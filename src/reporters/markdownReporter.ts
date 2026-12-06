import fs from 'node:fs/promises';
import path from 'node:path';
import type { ConsolidatedAnalysis } from '../core/analyzer.js';
import type { ImpactLevel } from '../core/auditor.js';

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatMs(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)} s (${ms} ms)`;
  }
  return `${ms} ms`;
}

function formatDatePtBr(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'medium',
  });
}

function translateImpact(impact: ImpactLevel | 'mixed'): string {
  switch (impact) {
    case 'critical':
      return 'Crítica';
    case 'serious':
      return 'Séria';
    case 'moderate':
      return 'Moderada';
    case 'minor':
      return 'Menor';
    default:
      return 'Mista';
  }
}

export async function generateMarkdownReport(
  analysis: ConsolidatedAnalysis,
  outputRoot: string
): Promise<string> {
  const reportPath = path.join(outputRoot, 'RELATORIO_AUDITORIA_WCAG.md');

  const lines: string[] = [];

  lines.push('# Relatório Técnico de Auditoria de Acessibilidade Digital (WCAG 2.1/2.2 & eMAG)');
  lines.push('');
  lines.push(`**Data da execução:** ${formatDatePtBr(analysis.generatedAt)}  `);
  lines.push('**Motor de auditoria:** Playwright (Chromium Headless) + `@axe-core/playwright`  ');
  lines.push(
    '**Conjunto de regras aplicadas:** `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`'
  );
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 1. Resumo Executivo');
  lines.push('');
  lines.push(
    `- **Portais configurados:** ${analysis.totalConfigured} | **Auditados com sucesso:** ${analysis.totalAuditedSuccess} | **Indisponíveis/bloqueados:** ${analysis.totalAuditedError}`
  );
  lines.push(
    `- **Total de regras WCAG/Best-Practice violadas (soma por portal):** ${analysis.totalsByRule.total} ocorrências de regras`
  );
  lines.push(
    `  - **Críticas:** ${analysis.totalsByRule.critical} | **Sérias:** ${analysis.totalsByRule.serious} | **Moderadas:** ${analysis.totalsByRule.moderate} | **Menores:** ${analysis.totalsByRule.minor}`
  );
  lines.push(
    `- **Total de elementos DOM afetados (nós):** ${analysis.totalsByNode.total} elementos`
  );
  lines.push(
    `  - **Críticos:** ${analysis.totalsByNode.critical} | **Sérios:** ${analysis.totalsByNode.serious} | **Moderados:** ${analysis.totalsByNode.moderate} | **Menores:** ${analysis.totalsByNode.minor}`
  );
  lines.push(
    `- **Tempo médio de carregamento (\`load\`):** ${formatMs(analysis.averages.loadMs)}`
  );
  lines.push(
    `- **Tempo médio de \`DOMContentLoaded\`:** ${formatMs(analysis.averages.domContentLoadedMs)}`
  );
  lines.push(
    `- **Média de requisições HTTP / peso transferido:** ${analysis.averages.requestCount} requisições / ${formatBytes(analysis.averages.transferSizeBytes)}`
  );
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 2. Tabela Comparativa por Portal');
  lines.push('');
  lines.push(
    '> Os valores numéricos nas colunas de severidade representam a quantidade de **regras distintas violadas** no portal segundo o `axe-core` (entre parênteses, o total de elementos DOM afetados na coluna Total).'
  );
  lines.push('');
  lines.push('| Portal | Tempo Load | Críticas | Sérias | Moderadas | Menores | Total |');
  lines.push('| :--- | ---: | ---: | ---: | ---: | ---: | ---: |');

  for (const res of analysis.results) {
    if (res.status === 'success') {
      const loadLabel = res.performance ? formatMs(res.performance.loadMs) : 'N/D';
      const r = res.violationsByRule;
      const n = res.violationsByNode;
      lines.push(
        `| ${res.name} | ${loadLabel} | ${r.critical} | ${r.serious} | ${r.moderate} | ${r.minor} | ${r.total} (${n.total} nós) |`
      );
    } else {
      lines.push(`| ${res.name} | Erro/Timeout | - | - | - | - | Indisponível |`);
    }
  }

  lines.push('');
  lines.push('### 2.1 Métricas de Rede, Performance e Evidências por Portal');
  lines.push('');
  lines.push(
    '| Portal | Esfera | Status | DCL | Requisições | Peso Transferido | Evidências |'
  );
  lines.push('| :--- | :--- | :--- | ---: | ---: | ---: | :--- |');

  for (const res of analysis.results) {
    const jsonRel = `json/${res.slug}.json`;
    const deskRel = res.screenshots.desktop ? `screenshots/${res.slug}-desktop.png` : null;
    const mobRel = res.screenshots.mobile ? `screenshots/${res.slug}-mobile.png` : null;

    const evidenceLinks = [`[JSON](${jsonRel})`];
    if (deskRel) evidenceLinks.push(`[Desktop](${deskRel})`);
    if (mobRel) evidenceLinks.push(`[Mobile](${mobRel})`);

    if (res.status === 'success' && res.performance) {
      lines.push(
        `| ${res.name} | ${res.sphere} | OK (HTTP ${res.httpStatus ?? 200}) | ${formatMs(res.performance.domContentLoadedMs)} | ${res.performance.requestCount} | ${formatBytes(res.performance.transferSizeBytes)} | ${evidenceLinks.join(' · ')} |`
      );
    } else {
      const safeErr = (res.errorMessage ?? 'Falha de conexão').replace(/\|/g, '/');
      lines.push(
        `| ${res.name} | ${res.sphere} | Falha: ${safeErr} | - | - | - | ${evidenceLinks.join(' · ')} |`
      );
    }
  }

  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## 3. Top 5 Violações Mais Recorrentes e Impacto para o Cidadão');
  lines.push('');

  if (analysis.topViolations.length === 0) {
    lines.push(
      'Nenhuma violação foi registrada na execução atual (ou todos os portais alvo estavam inacessíveis).'
    );
  } else {
    analysis.topViolations.forEach((v, idx) => {
      lines.push(`### 3.${idx + 1} \`${v.id}\` — ${v.help}`);
      lines.push('');
      lines.push(
        `- **Severidade predominante:** ${translateImpact(v.impact)} | **Critério:** ${v.wcagCriteria}`
      );
      lines.push(
        `- **Recorrência:** Presente em **${v.portalsAffected} de ${analysis.totalAuditedSuccess}** portais auditados (${v.portalNames.join(', ')})`
      );
      lines.push(`- **Elementos DOM afetados:** ${v.totalNodesAffected} nós`);
      lines.push(`- **Impacto real para o cidadão:** ${v.citizenImpact}`);
      lines.push(`- **Referência oficial:** ${v.helpUrl}`);
      lines.push('');
      lines.push('Exemplo capturado durante a auditoria:');
      lines.push('```html');
      lines.push(`<!-- Seletor CSS: ${v.sampleSelector} -->`);
      lines.push(v.sampleHtml);
      lines.push('```');
      lines.push('');
    });
  }

  lines.push('---');
  lines.push('');
  lines.push('## 4. Guia de Remediação Técnica (Antes e Depois)');
  lines.push('');
  lines.push(
    'Os exemplos abaixo apresentam padrões práticos de correção em HTML5, CSS e WAI-ARIA aplicáveis diretamente às falhas identificadas na varredura automatizada e aos requisitos essenciais da WCAG 2.2 e do eMAG 3.1.'
  );
  lines.push('');

  for (const guide of analysis.remediationGuides) {
    lines.push(`### ${guide.title} (\`${guide.ruleId}\`)`);
    lines.push('');
    lines.push(
      `- **Referência normativa:** ${guide.wcagReference} | **Severidade:** ${translateImpact(guide.severity)} | **Portais afetados nesta execução:** ${guide.foundInPortals}`
    );

    if (guide.observedExample) {
      lines.push(
        `- **Trecho real detectado (${guide.observedExample.portalName}):** seletor \`${guide.observedExample.selector}\``
      );
    }

    lines.push('');
    lines.push('**Antes (Não conforme):**');
    lines.push('```html');
    lines.push(guide.beforeCode);
    lines.push('```');
    lines.push('');
    lines.push('**Depois (Conforme WCAG 2.2 / eMAG):**');
    lines.push('```html');
    lines.push(guide.afterCode);
    lines.push('```');
    lines.push('');
    lines.push(`> **Nota técnica:** ${guide.technicalNotes}`);
    lines.push('');
  }

  await fs.writeFile(reportPath, lines.join('\n'), 'utf-8');
  return reportPath;
}
