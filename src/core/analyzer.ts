import type { ImpactLevel, PortalAuditResult, SeveritySummary } from './auditor.js';

export interface TopViolationSummary {
  id: string;
  impact: ImpactLevel;
  help: string;
  description: string;
  helpUrl: string;
  wcagCriteria: string;
  portalsAffected: number;
  portalNames: string[];
  totalNodesAffected: number;
  citizenImpact: string;
  sampleSelector: string;
  sampleHtml: string;
}

export interface RemediationGuideItem {
  ruleId: string;
  title: string;
  wcagReference: string;
  severity: ImpactLevel | 'mixed';
  foundInPortals: number;
  problemSummary: string;
  observedExample?: {
    portalName: string;
    selector: string;
    html: string;
  };
  beforeCode: string;
  afterCode: string;
  technicalNotes: string;
}

export interface ConsolidatedAnalysis {
  generatedAt: string;
  totalConfigured: number;
  totalAuditedSuccess: number;
  totalAuditedError: number;
  results: PortalAuditResult[];
  totalsByRule: SeveritySummary;
  totalsByNode: SeveritySummary;
  averages: {
    domContentLoadedMs: number;
    loadMs: number;
    requestCount: number;
    transferSizeBytes: number;
  };
  topViolations: TopViolationSummary[];
  remediationGuides: RemediationGuideItem[];
}

interface RuleKnowledge {
  title: string;
  wcagCriteria: string;
  citizenImpact: string;
  beforeCode: string;
  afterCode: string;
  technicalNotes: string;
}

const KNOWLEDGE_BASE: Record<string, RuleKnowledge> = {
  'color-contrast': {
    title: 'Contraste Insuficiente entre Texto e Plano de Fundo',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 1.4.3 (Contraste Mínimo - Nível AA)',
    citizenImpact:
      'Pessoas com baixa visão, daltonismo, idosos ou usuários acessando serviços públicos em telas sob luz solar intensa não conseguem ler rótulos, avisos e botões de serviço.',
    beforeCode: `<!-- Antes: cinza claro sobre branco (razão ~2.5:1 - reprova WCAG AA) -->
<button class="btn-servico" style="color: #9ca3af; background-color: #ffffff;">
  Emitir Guia de Pagamento
</button>`,
    afterCode: `<!-- Depois: contraste >= 4.5:1 para texto normal (razão ~7.5:1) -->
<button class="btn-servico" style="color: #1e293b; background-color: #f8fafc; border: 2px solid #0f172a;">
  Emitir Guia de Pagamento
</button>`,
    technicalNotes:
      'Garanta razão mínima de 4.5:1 para textos normais e 3:1 para textos grandes (>= 18pt ou 14pt negrito) e componentes de interface.',
  },
  'image-alt': {
    title: 'Imagens sem Texto Alternativo (atributo alt)',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 1.1.1 (Conteúdo Não Textual - Nível A)',
    citizenImpact:
      'Leitores de tela (NVDA, JAWS, TalkBack) leem apenas o nome do arquivo ou ignoram informações essenciais contidas em banners, ícones de serviço e infográficos.',
    beforeCode: `<!-- Antes: leitor de tela anuncia apenas "imagem" ou o nome do arquivo -->
<a href="/servicos/ipva">
  <img src="/assets/banner-ipva-2026.png">
</a>`,
    afterCode: `<!-- Depois: descrição objetiva da finalidade da imagem; imagens decorativas usam alt="" -->
<a href="/servicos/ipva">
  <img src="/assets/banner-ipva-2026.png" alt="Consultar e emitir guia de pagamento do IPVA 2026">
</a>
<img src="/assets/divisor-decorativo.svg" alt="" aria-hidden="true">`,
    technicalNotes:
      'Imagens informativas ou funcionais exigem alt descritivo da ação/conteúdo; imagens puramente decorativas devem receber alt="" vazio.',
  },
  'button-name': {
    title: 'Botões sem Nome Acessível (aria-label ou texto interno)',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 4.1.2 (Nome, Função e Valor - Nível A)',
    citizenImpact:
      'Usuários cegos ouvindo via NVDA/TalkBack escutam apenas "botão" sem saber se ele abre o menu, fecha um modal ou envia um formulário.',
    beforeCode: `<!-- Antes: botão apenas com ícone, sem texto legível por leitor de tela -->
<button class="btn-search" onclick="abrirBusca()">
  <i class="fa fa-search" aria-hidden="true"></i>
</button>`,
    afterCode: `<!-- Depois: aria-label explícito descrevendo a ação do botão -->
<button type="button" class="btn-search" aria-label="Abrir pesquisa no portal" onclick="abrirBusca()">
  <i class="fa fa-search" aria-hidden="true"></i>
</button>`,
    technicalNotes:
      'Todo <button> com apenas ícones SVG ou fontes de ícones deve possuir aria-label claro ou um <span class="sr-only"> visível apenas para tecnologias assistivas.',
  },
  'link-name': {
    title: 'Links sem Texto Discernível ou Nome Acessível',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 2.4.4 / 4.1.2 (Finalidade do Link - Nível A)',
    citizenImpact:
      'Pessoas que navegam por lista de links em leitores de tela encontram links anunciados apenas como URL bruta ou "link sem texto", impedindo acesso a editais e serviços.',
    beforeCode: `<!-- Antes: link contendo apenas ícone sem rótulo acessível -->
<a href="/transparencia/licitacoes" class="card-link">
  <svg viewBox="0 0 24 24"><path d="M5 12h14..."/></svg>
</a>`,
    afterCode: `<!-- Depois: aria-label no link e SVG marcado como decorativo -->
<a href="/transparencia/licitacoes" class="card-link" aria-label="Acessar portal de licitações e contratos">
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14..."/></svg>
</a>`,
    technicalNotes:
      'Evite links genéricos como "clique aqui" ou links de ícone sem texto; use aria-label descritivo do destino.',
  },
  'label': {
    title: 'Campos de Formulário sem Elemento <label> Associado',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 1.3.1 e 3.3.2 (Rótulos ou Instruções - Nível A)',
    citizenImpact:
      'Ao navegar com Tab entre inputs de CPF, protocolo ou busca, usuários de leitores de tela não sabem qual dado digitar, além de reduzir a área clicável para pessoas com deficiência motora.',
    beforeCode: `<!-- Antes: uso exclusivo de placeholder (desaparece ao digitar e não substitui label) -->
<input type="text" id="cpf" placeholder="Digite seu CPF">`,
    afterCode: `<!-- Depois: associação explícita via for/id -->
<label for="cpf">CPF do Cidadão (somente números)</label>
<input type="text" id="cpf" name="cpf" autocomplete="off" aria-describedby="cpf-ajuda">
<small id="cpf-ajuda">Informe os 11 dígitos sem pontos ou traço.</small>`,
    technicalNotes:
      'Use <label for="id"> sempre que possível; como alternativa em barras compactas, utilize aria-label ou aria-labelledby.',
  },
  'heading-order': {
    title: 'Hierarquia de Cabeçalhos (Headings) Quebrada',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 1.3.1 / 2.4.6 (Relações e Cabeçalhos - AA / Best Practice)',
    citizenImpact:
      'Usuários de leitores de tela navegam pelas páginas saltando de h1 para h2 e h3 (tecla H no NVDA). Saltos de h1 direto para h4 desorientam a estrutura lógica do portal.',
    beforeCode: `<!-- Antes: salto de h1 para h4 por motivo puramente visual -->
<h1>Portal de Serviços</h1>
<h4>Destaques da Semana</h4>`,
    afterCode: `<!-- Depois: sequência semântica contínua estilizada via CSS -->
<h1>Portal de Serviços</h1>
<h2 class="titulo-destaque-sm">Destaques da Semana</h2>`,
    technicalNotes:
      'Mantenha apenas um <h1> principal e não pule níveis hierárquicos (h1 -> h2 -> h3). Use classes CSS para ajustar tamanho visual.',
  },
  'region': {
    title: 'Conteúdo Fora de Regiões Semânticas (Landmarks ARIA/HTML5)',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 1.3.1 (Best Practice / eMAG)',
    citizenImpact:
      'Impede que usuários de tecnologias assistivas pulem diretamente para o conteúdo principal (<main>), navegação (<nav>) ou rodapé (<footer>).',
    beforeCode: `<!-- Antes: blocos estruturados apenas com div genéricas -->
<div class="topo">...</div>
<div class="conteudo">...</div>`,
    afterCode: `<!-- Depois: uso de landmarks HTML5 semânticas + link pular para conteúdo -->
<a href="#conteudo-principal" class="skip-link">Ir para o conteúdo principal</a>
<header><nav aria-label="Menu principal">...</nav></header>
<main id="conteudo-principal">...</main>
<footer>...</footer>`,
    technicalNotes:
      'Envolva todo conteúdo visível em landmarks (<header>, <nav>, <main>, <footer>) e forneça atalho "Ir para o conteúdo" conforme o eMAG.',
  },
  'html-has-lang': {
    title: 'Ausência ou Invalidade do Atributo lang no Elemento <html>',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 3.1.1 (Idioma da Página - Nível A)',
    citizenImpact:
      'Leitores de tela aplicam pronúncia em inglês sobre textos em português brasileiro, tornando o portal incompreensível.',
    beforeCode: `<!-- Antes -->
<html>`,
    afterCode: `<!-- Depois -->
<html lang="pt-BR">`,
    technicalNotes:
      'Defina lang="pt-BR" na tag raiz <html> para que sintetizadores de voz selecionem o dicionário fonético correto.',
  },
  'landmark-one-main': {
    title: 'Ausência de Região Principal Única (<main>)',
    wcagCriteria: 'eMAG / WCAG Best Practice (Estrutura Semântica)',
    citizenImpact:
      'Usuários de teclado e leitores de tela precisam percorrer dezenas de links de menu antes de chegar ao conteúdo útil da página.',
    beforeCode: `<div id="app"><div class="page-content">...</div></div>`,
    afterCode: `<div id="app"><main id="conteudo-principal">...</main></div>`,
    technicalNotes: 'Garanta exatamente um elemento <main> visível contendo o conteúdo central da página.',
  },
  'frame-title': {
    title: 'Elementos <iframe> sem Atributo title Descritivo',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 4.1.2 (Nome, Função e Valor - Nível A)',
    citizenImpact:
      'Widgets incorporados (VLibras, mapas, formulários externos ou vídeos) são anunciados como quadros anônimos sem contexto.',
    beforeCode: `<iframe src="https://vlibras.gov.br/app"></iframe>`,
    afterCode: `<iframe src="https://vlibras.gov.br/app" title="Tradutor automático de Libras (VLibras)"></iframe>`,
    technicalNotes: 'Adicione title objetivo a todo <iframe> funcional ou aria-hidden="true" caso seja apenas técnico/oculto.',
  },
  'target-size': {
    title: 'Área de Toque / Clique Abaixo do Tamanho Mínimo (WCAG 2.2)',
    wcagCriteria: 'WCAG 2.2 Critério 2.5.8 (Tamanho do Alvo Mínimo - Nível AA)',
    citizenImpact:
      'Links e controles menores que 24x24 CSS px e muito próximos entre si dificultam o acionamento por pessoas com tremores, deficiência motora, idosos ou usuários de smartphones com TalkBack.',
    beforeCode: `<!-- Antes: controles compactos de fonte/paginação com área menor que 24x24px -->
<a href="#" id="aumentar-fonte" style="padding: 2px; font-size: 12px;">A+</a>`,
    afterCode: `<!-- Depois: área mínima interativa de 24x24px (recomendado 44x44px em mobile) -->
<button type="button" id="aumentar-fonte"
  style="min-width: 32px; min-height: 32px; padding: 6px 10px; display: inline-flex; align-items: center; justify-content: center;">
  A+
</button>`,
    technicalNotes:
      'A WCAG 2.2 exige alvo interativo mínimo de 24x24 CSS px (ou espaçamento livre equivalente). Para uso confortável em telas touch, adote 44x44 px.',
  },
  list: {
    title: 'Estrutura Semântica Incorreta em Listas (<ul> / <ol>)',
    wcagCriteria: 'WCAG 2.1/2.2 Critério 1.3.1 (Informações e Relações - Nível A)',
    citizenImpact:
      'Quando elementos <div> ou <span> são colocados diretamente dentro de <ul> ou <ol> sem <li>, leitores de tela (NVDA/TalkBack) perdem a contagem correta de itens de menu e listas de serviços.',
    beforeCode: `<!-- Antes: elementos não permitidos como filhos diretos de <ul> -->
<ul class="menu-servicos">
  <div class="item"><a href="/ipva">IPVA</a></div>
</ul>`,
    afterCode: `<!-- Depois: apenas <li> como filhos diretos de <ul> ou <ol> -->
<ul class="menu-servicos">
  <li class="item"><a href="/ipva">IPVA</a></li>
</ul>`,
    technicalNotes:
      'Elementos <ul> e <ol> devem conter apenas <li>, <script> ou <template> como filhos diretos.',
  },
};

const IMPACT_WEIGHT: Record<ImpactLevel, number> = {
  critical: 4,
  serious: 3,
  moderate: 2,
  minor: 1,
};

function extractWcagTag(tags: string[]): string {
  const wcagTags = tags.filter((t) => /^wcag\d+/.test(t));
  return wcagTags.length > 0 ? wcagTags.join(', ') : 'best-practice';
}

function defaultCitizenImpact(impact: ImpactLevel, help: string): string {
  const prefix =
    impact === 'critical'
      ? 'Barreira severa que bloqueia o acesso autônomo:'
      : impact === 'serious'
        ? 'Obstáculo relevante para leitores de tela e navegação por teclado:'
        : 'Prejuízo à compreensão e ergonomia assistiva:';
  return `${prefix} ${help} Impacta cidadãos que dependem de NVDA, TalkBack, ampliação de tela ou tabulação por teclado.`;
}

export function analyzeAuditResults(results: PortalAuditResult[]): ConsolidatedAnalysis {
  const successful = results.filter((r) => r.status === 'success');
  const failed = results.filter((r) => r.status !== 'success');

  const totalsByRule: SeveritySummary = { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0 };
  const totalsByNode: SeveritySummary = { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0 };

  let sumDcl = 0;
  let sumLoad = 0;
  let sumRequests = 0;
  let sumBytes = 0;

  interface RuleAggregation {
    id: string;
    impact: ImpactLevel;
    help: string;
    description: string;
    helpUrl: string;
    tags: Set<string>;
    portalNames: Set<string>;
    totalNodesAffected: number;
    samplePortalName: string;
    sampleSelector: string;
    sampleHtml: string;
  }

  const ruleMap = new Map<string, RuleAggregation>();

  for (const res of successful) {
    totalsByRule.critical += res.violationsByRule.critical;
    totalsByRule.serious += res.violationsByRule.serious;
    totalsByRule.moderate += res.violationsByRule.moderate;
    totalsByRule.minor += res.violationsByRule.minor;
    totalsByRule.total += res.violationsByRule.total;

    totalsByNode.critical += res.violationsByNode.critical;
    totalsByNode.serious += res.violationsByNode.serious;
    totalsByNode.moderate += res.violationsByNode.moderate;
    totalsByNode.minor += res.violationsByNode.minor;
    totalsByNode.total += res.violationsByNode.total;

    if (res.performance) {
      sumDcl += res.performance.domContentLoadedMs;
      sumLoad += res.performance.loadMs;
      sumRequests += res.performance.requestCount;
      sumBytes += res.performance.transferSizeBytes;
    }

    for (const v of res.violations) {
      const existing = ruleMap.get(v.id);
      const firstExample = v.examples[0];
      const selector = firstExample?.target.join(' > ') || 'N/A';
      const html = firstExample?.html || 'N/A';

      if (!existing) {
        ruleMap.set(v.id, {
          id: v.id,
          impact: v.impact,
          help: v.help,
          description: v.description,
          helpUrl: v.helpUrl,
          tags: new Set(v.tags),
          portalNames: new Set([res.name]),
          totalNodesAffected: v.nodesCount,
          samplePortalName: res.name,
          sampleSelector: selector,
          sampleHtml: html,
        });
      } else {
        existing.portalNames.add(res.name);
        existing.totalNodesAffected += v.nodesCount;
        for (const tag of v.tags) {
          existing.tags.add(tag);
        }
        if (IMPACT_WEIGHT[v.impact] > IMPACT_WEIGHT[existing.impact]) {
          existing.impact = v.impact;
        }
      }
    }
  }

  const countOk = successful.length || 1;
  const averages = {
    domContentLoadedMs: successful.length > 0 ? Math.round(sumDcl / countOk) : 0,
    loadMs: successful.length > 0 ? Math.round(sumLoad / countOk) : 0,
    requestCount: successful.length > 0 ? Math.round(sumRequests / countOk) : 0,
    transferSizeBytes: successful.length > 0 ? Math.round(sumBytes / countOk) : 0,
  };

  const sortedRules = Array.from(ruleMap.values()).sort((a, b) => {
    if (b.portalNames.size !== a.portalNames.size) {
      return b.portalNames.size - a.portalNames.size;
    }
    if (IMPACT_WEIGHT[b.impact] !== IMPACT_WEIGHT[a.impact]) {
      return IMPACT_WEIGHT[b.impact] - IMPACT_WEIGHT[a.impact];
    }
    return b.totalNodesAffected - a.totalNodesAffected;
  });

  const topViolations: TopViolationSummary[] = sortedRules.slice(0, 5).map((item) => {
    const known = KNOWLEDGE_BASE[item.id];
    return {
      id: item.id,
      impact: item.impact,
      help: item.help,
      description: item.description,
      helpUrl: item.helpUrl,
      wcagCriteria: known?.wcagCriteria ?? extractWcagTag(Array.from(item.tags)),
      portalsAffected: item.portalNames.size,
      portalNames: Array.from(item.portalNames),
      totalNodesAffected: item.totalNodesAffected,
      citizenImpact: known?.citizenImpact ?? defaultCitizenImpact(item.impact, item.help),
      sampleSelector: item.sampleSelector,
      sampleHtml: item.sampleHtml,
    };
  });

  // Monta Guia de Remediação Técnica priorizando falhas realmente encontradas + padrões essenciais WCAG/eMAG
  const priorityGuideIds = [
    'color-contrast',
    'image-alt',
    'button-name',
    'link-name',
    'label',
    'heading-order',
  ];

  const selectedIds = new Set<string>();
  for (const top of topViolations) {
    if (KNOWLEDGE_BASE[top.id]) {
      selectedIds.add(top.id);
    }
  }
  for (const coreId of priorityGuideIds) {
    if (selectedIds.size < 6 || ruleMap.has(coreId)) {
      selectedIds.add(coreId);
    }
  }

  const remediationGuides: RemediationGuideItem[] = Array.from(selectedIds).map((ruleId) => {
    const agg = ruleMap.get(ruleId);
    const known = KNOWLEDGE_BASE[ruleId];

    return {
      ruleId,
      title: known?.title ?? agg?.help ?? ruleId,
      wcagReference:
        known?.wcagCriteria ?? (agg ? extractWcagTag(Array.from(agg.tags)) : 'WCAG 2.2 AA'),
      severity: agg?.impact ?? 'serious',
      foundInPortals: agg?.portalNames.size ?? 0,
      problemSummary:
        agg?.description ??
        known?.citizenImpact ??
        'Violação recorrente de acessibilidade em portais governamentais.',
      observedExample: agg
        ? {
            portalName: agg.samplePortalName,
            selector: agg.sampleSelector,
            html: agg.sampleHtml,
          }
        : undefined,
      beforeCode: known?.beforeCode ?? `<!-- Exemplo não conforme (${ruleId}) -->`,
      afterCode: known?.afterCode ?? `<!-- Exemplo corrigido (${ruleId}) -->`,
      technicalNotes:
        known?.technicalNotes ?? 'Consulte a documentação oficial da WCAG 2.2 e do eMAG 3.1.',
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    totalConfigured: results.length,
    totalAuditedSuccess: successful.length,
    totalAuditedError: failed.length,
    results,
    totalsByRule,
    totalsByNode,
    averages,
    topViolations,
    remediationGuides,
  };
}
