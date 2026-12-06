import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import type { AuditTarget } from '../config/targets.js';

export type ImpactLevel = 'critical' | 'serious' | 'moderate' | 'minor';

export interface ViolationExample {
  target: string[];
  html: string;
}

export interface AuditViolation {
  id: string;
  impact: ImpactLevel;
  description: string;
  help: string;
  helpUrl: string;
  tags: string[];
  nodesCount: number;
  examples: ViolationExample[];
}

export interface SeveritySummary {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
  total: number;
}

export interface PerformanceMetrics {
  domContentLoadedMs: number;
  loadMs: number;
  requestCount: number;
  transferSizeBytes: number;
}

export interface PortalAuditResult {
  slug: string;
  name: string;
  sphere: AuditTarget['sphere'];
  requestedUrl: string;
  finalUrl: string | null;
  httpStatus: number | null;
  status: 'success' | 'error';
  errorMessage?: string;
  auditedAt: string;
  axeTags: string[];
  performance: PerformanceMetrics | null;
  violationsByRule: SeveritySummary;
  violationsByNode: SeveritySummary;
  passesCount: number;
  incompleteCount: number;
  violations: AuditViolation[];
  screenshots: {
    desktop: string | null;
    mobile: string | null;
  };
  jsonPath: string;
}

export const AXE_WCAG_TAGS = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22aa',
  'best-practice',
];

const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const MOBILE_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

function createEmptySeveritySummary(): SeveritySummary {
  return { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0 };
}

function normalizeImpact(impact: string | null | undefined): ImpactLevel {
  if (impact === 'critical' || impact === 'serious' || impact === 'moderate' || impact === 'minor') {
    return impact;
  }
  return 'minor';
}

async function navigateResiliently(
  page: Page,
  url: string,
  timeoutMs: number
): Promise<{ httpStatus: number | null; finalUrl: string }> {
  const response = await page.goto(url, {
    waitUntil: 'domcontentloaded',
    timeout: timeoutMs,
  });

  // Aguarda evento load sem abortar caso scripts de terceiros demorem além de 15s
  await page
    .waitForLoadState('load', { timeout: Math.min(15000, timeoutMs) })
    .catch(() => undefined);

  // Pequena janela de estabilização para scripts de hidratação/CSS
  await page.waitForTimeout(1500);

  return {
    httpStatus: response ? response.status() : null,
    finalUrl: page.url(),
  };
}

async function collectPerformanceMetrics(
  page: Page,
  trackedRequestCount: number,
  trackedBytes: number,
  fallbackWallMs: number
): Promise<PerformanceMetrics> {
  const navData = await page.evaluate(() => {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const resEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

    const nav = navEntries[0];
    const domContentLoadedMs = nav
      ? Math.max(0, Math.round(nav.domContentLoadedEventEnd - nav.startTime))
      : 0;
    const loadMs = nav && nav.loadEventEnd > 0
      ? Math.max(0, Math.round(nav.loadEventEnd - nav.startTime))
      : 0;

    let transferSizeBytes = nav ? nav.transferSize || nav.encodedBodySize || 0 : 0;
    for (const res of resEntries) {
      transferSizeBytes += res.transferSize || res.encodedBodySize || 0;
    }

    return {
      domContentLoadedMs,
      loadMs,
      resourceCount: resEntries.length + (nav ? 1 : 0),
      transferSizeBytes,
    };
  });

  return {
    domContentLoadedMs: navData.domContentLoadedMs > 0 ? navData.domContentLoadedMs : fallbackWallMs,
    loadMs: navData.loadMs > 0 ? navData.loadMs : fallbackWallMs,
    requestCount: Math.max(navData.resourceCount, trackedRequestCount),
    transferSizeBytes: Math.max(navData.transferSizeBytes, trackedBytes),
  };
}

async function captureMobileScreenshot(
  browser: Browser,
  desktopPage: Page,
  url: string,
  outputPath: string,
  timeoutMs: number
): Promise<string | null> {
  const mobileContext = await browser.newContext({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
    locale: 'pt-BR',
    userAgent: MOBILE_USER_AGENT,
    ignoreHTTPSErrors: true,
  });

  try {
    const mobilePage = await mobileContext.newPage();
    await navigateResiliently(mobilePage, url, Math.min(timeoutMs, 30000));
    await mobilePage.screenshot({ path: outputPath, fullPage: false });
    return outputPath;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`  [AVISO] Contexto mobile falhou (${msg}); usando redimensionamento de viewport 360x800.`);
    try {
      await desktopPage.setViewportSize({ width: 360, height: 800 });
      await desktopPage.waitForTimeout(600);
      await desktopPage.screenshot({ path: outputPath, fullPage: false });
      return outputPath;
    } catch (fallbackErr) {
      const fallbackMsg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
      console.warn(`  [AVISO] Falha no fallback mobile (360x800): ${fallbackMsg}`);
      return null;
    }
  } finally {
    await mobileContext.close();
  }
}

async function auditSingleTarget(
  browser: Browser,
  target: AuditTarget,
  outputRoot: string
): Promise<PortalAuditResult> {
  const jsonDir = path.join(outputRoot, 'json');
  const screenshotsDir = path.join(outputRoot, 'screenshots');
  const jsonPath = path.join(jsonDir, `${target.slug}.json`);
  const relativeJsonPath = `output/json/${target.slug}.json`;

  const urlsToTry = [target.url, ...(target.fallbackUrls ?? [])];
  let lastError = 'Erro desconhecido durante o carregamento.';

  for (const candidateUrl of urlsToTry) {
    const desktopContext = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      locale: 'pt-BR',
      userAgent: DESKTOP_USER_AGENT,
      ignoreHTTPSErrors: true,
    });

    let trackedRequests = 0;
    let trackedBytes = 0;

    try {
      const page = await desktopContext.newPage();

      page.on('response', (res) => {
        trackedRequests += 1;
        const headerLen = res.headers()['content-length'];
        if (headerLen) {
          const parsed = Number.parseInt(headerLen, 10);
          if (Number.isFinite(parsed) && parsed > 0) {
            trackedBytes += parsed;
          }
        }
      });

      const navStart = Date.now();
      const { httpStatus, finalUrl } = await navigateResiliently(
        page,
        candidateUrl,
        target.timeoutMs
      );
      const wallElapsedMs = Date.now() - navStart;

      if (httpStatus !== null && httpStatus >= 400) {
        throw new Error(`HTTP ${httpStatus} retornado por ${finalUrl}`);
      }

      const bodyText = await page.evaluate(() => document.body?.innerText?.trim() ?? '');
      const hasBotChallenge =
        /confirmar que você é humano|verifica se você não é um bot|verificação de segurança antes de continuar|verify you are human|just a moment|cloudflare|captcha/i.test(
          bodyText
        );
      const isShortBlockPage =
        bodyText.length < 40 &&
        /access denied|forbidden|blocked/i.test(bodyText);

      if (hasBotChallenge || (httpStatus === 202 && bodyText.length < 500) || isShortBlockPage) {
        throw new Error(
          `Bloqueio anti-bot / verificação humana detectada (HTTP ${httpStatus ?? 'N/A'}) em ${finalUrl}`
        );
      }

      const performance = await collectPerformanceMetrics(
        page,
        trackedRequests,
        trackedBytes,
        wallElapsedMs
      );

      // Screenshot Desktop (1366x768)
      const desktopShotAbs = path.join(screenshotsDir, `${target.slug}-desktop.png`);
      await page.screenshot({ path: desktopShotAbs, fullPage: false });
      const desktopShotRel = `output/screenshots/${target.slug}-desktop.png`;

      // Varredura Axe-Core (WCAG 2.1/2.2 + best-practice)
      const axeResults = await new AxeBuilder({ page })
        .withTags(AXE_WCAG_TAGS)
        .analyze();

      const violationsByRule = createEmptySeveritySummary();
      const violationsByNode = createEmptySeveritySummary();

      const violations: AuditViolation[] = axeResults.violations.map((v) => {
        const impact = normalizeImpact(v.impact);
        violationsByRule[impact] += 1;
        violationsByRule.total += 1;

        const nodesCount = v.nodes.length;
        violationsByNode[impact] += nodesCount;
        violationsByNode.total += nodesCount;

        const examples: ViolationExample[] = v.nodes.slice(0, 2).map((n) => ({
          target: n.target.map((t) => (typeof t === 'string' ? t : JSON.stringify(t))),
          html: n.html.length > 320 ? `${n.html.slice(0, 317)}...` : n.html,
        }));

        return {
          id: v.id,
          impact,
          description: v.description,
          help: v.help,
          helpUrl: v.helpUrl,
          tags: v.tags,
          nodesCount,
          examples,
        };
      });

      // Screenshot Mobile (360x800)
      const mobileShotAbs = path.join(screenshotsDir, `${target.slug}-mobile.png`);
      const mobileShotSaved = await captureMobileScreenshot(
        browser,
        page,
        finalUrl,
        mobileShotAbs,
        target.timeoutMs
      );
      const mobileShotRel = mobileShotSaved
        ? `output/screenshots/${target.slug}-mobile.png`
        : null;

      const result: PortalAuditResult = {
        slug: target.slug,
        name: target.name,
        sphere: target.sphere,
        requestedUrl: candidateUrl,
        finalUrl,
        httpStatus,
        status: 'success',
        auditedAt: new Date().toISOString(),
        axeTags: AXE_WCAG_TAGS,
        performance,
        violationsByRule,
        violationsByNode,
        passesCount: axeResults.passes.length,
        incompleteCount: axeResults.incomplete.length,
        violations,
        screenshots: {
          desktop: desktopShotRel,
          mobile: mobileShotRel,
        },
        jsonPath: relativeJsonPath,
      };

      await fs.writeFile(jsonPath, JSON.stringify(result, null, 2), 'utf-8');
      return result;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      console.warn(`  [AVISO] Tentativa em ${candidateUrl} falhou: ${lastError}`);
    } finally {
      await desktopContext.close();
    }
  }

  const failedResult: PortalAuditResult = {
    slug: target.slug,
    name: target.name,
    sphere: target.sphere,
    requestedUrl: target.url,
    finalUrl: null,
    httpStatus: null,
    status: 'error',
    errorMessage: lastError,
    auditedAt: new Date().toISOString(),
    axeTags: AXE_WCAG_TAGS,
    performance: null,
    violationsByRule: createEmptySeveritySummary(),
    violationsByNode: createEmptySeveritySummary(),
    passesCount: 0,
    incompleteCount: 0,
    violations: [],
    screenshots: {
      desktop: null,
      mobile: null,
    },
    jsonPath: relativeJsonPath,
  };

  await fs.writeFile(jsonPath, JSON.stringify(failedResult, null, 2), 'utf-8');
  return failedResult;
}

export async function runAuditPipeline(
  targets: AuditTarget[],
  outputRoot: string
): Promise<PortalAuditResult[]> {
  await fs.mkdir(path.join(outputRoot, 'json'), { recursive: true });
  await fs.mkdir(path.join(outputRoot, 'screenshots'), { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const results: PortalAuditResult[] = [];

  try {
    for (let i = 0; i < targets.length; i += 1) {
      const target = targets[i];
      console.log(`\n[${i + 1}/${targets.length}] Auditando: ${target.name} (${target.url})`);
      const result = await auditSingleTarget(browser, target, outputRoot);

      if (result.status === 'success') {
        console.log(
          `  [OK] Load: ${result.performance?.loadMs ?? 0}ms | Regras violadas: ${result.violationsByRule.total} ` +
            `(Críticas: ${result.violationsByRule.critical}, Sérias: ${result.violationsByRule.serious}, ` +
            `Moderadas: ${result.violationsByRule.moderate}, Menores: ${result.violationsByRule.minor}) | ` +
            `Nós afetados: ${result.violationsByNode.total}`
        );
      } else {
        console.error(`  [ERRO] Portal indisponível/bloqueado: ${result.errorMessage}`);
      }

      results.push(result);
    }
  } finally {
    await browser.close();
  }

  return results;
}
