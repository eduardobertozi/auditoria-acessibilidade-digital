import fs from 'node:fs/promises';
import path from 'node:path';
import type { ConsolidatedAnalysis } from '../core/analyzer.js';

function formatMs(ms: number): string {
  return `${(ms / 1000).toFixed(2)} s (${ms} ms)`;
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function generateAcademicReport(
  analysis: ConsolidatedAnalysis,
  outputRoot: string
): Promise<string> {
  const reportPath = path.join(outputRoot, 'ENTREGA_PEX_ACESSIBILIDADE.md');
  const executionDate = new Date(analysis.generatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const criticalAndSeriousRules =
    analysis.totalsByRule.critical + analysis.totalsByRule.serious;
  const criticalAndSeriousNodes =
    analysis.totalsByNode.critical + analysis.totalsByNode.serious;

  const top3Text =
    analysis.topViolations.length > 0
      ? analysis.topViolations
          .slice(0, 3)
          .map(
            (v, idx) =>
              `${idx + 1}. **\`${v.id}\`** (${v.help}): identificada em ${v.portalsAffected} portal(is), somando ${v.totalNodesAffected} elementos afetados.`
          )
          .join('\n')
      : 'Nenhuma violação tabulada nesta execução.';

  const tableRows = analysis.results
    .map((res) => {
      if (res.status === 'success' && res.performance) {
        const r = res.violationsByRule;
        const n = res.violationsByNode;
        return `| ${res.name} | ${res.sphere} | ${formatMs(res.performance.loadMs)} | ${r.critical} | ${r.serious} | ${r.total} (${n.total} nós) |`;
      }
      return `| ${res.name} | ${res.sphere} | Indisponível | - | - | Erro/Timeout |`;
    })
    .join('\n');

  const content = `# Projeto de Extensão Universitária (PEX) — Engenharia de Software

## 1. Título do Projeto
**Observatório Automatizado de Acessibilidade Digital (WCAG 2.2 / eMAG) e Desempenho em Portais Públicos Brasileiros**

---

## 2. Área Temática e Vinculação aos Objetivos de Desenvolvimento Sustentável (ONU)

- **Área Temática:** Tecnologia, Inovação, Acessibilidade Digital e Cidadania (Engenharia de Software Aplicada).
- **ODS 9 — Indústria, Inovação e Infraestrutura:** Promove infraestrutura digital pública mais resiliente, padronizada e tecnicamente mensurável por meio de engenharia de software automatizada e código aberto.
- **ODS 10 — Redução das Desigualdades:** Atua diretamente sobre barreiras digitais que excluem pessoas com deficiência visual, motora, auditiva ou cognitiva, além de idosos e cidadãos em conexões limitadas, do acesso autônomo a serviços públicos essenciais.

---

## 3. Contextualização e Problema

A digitalização dos serviços públicos brasileiros ampliou o alcance do Estado, mas também consolidou barreiras de exclusão quando portais governamentais são publicados sem conformidade técnica com padrões de acessibilidade. Cidadãos que utilizam leitores de tela (como NVDA, JAWS e TalkBack), navegação exclusiva por teclado ou recursos de ampliação e alto contraste frequentemente ficam impedidos de consultar informações de transparência, emitir guias tributárias, acessar serviços de trânsito ou localizar dados abertos.

Do ponto de vista legal e normativo, a **Lei Brasileira de Inclusão da Pessoa com Deficiência (Lei nº 13.146/2015, Art. 63)** determina a obrigatoriedade de acessibilidade nos sítios da internet mantidos por empresas com sede ou representação comercial no País e por órgãos de governo, em consonância com o **Modelo de Acessibilidade em Governo Eletrônico (eMAG)** e as diretrizes internacionais **WCAG 2.1/2.2 (W3C)**. Apesar da exigência legal, falta monitoramento contínuo, automatizado e auditável que transforme violações técnicas em diagnósticos objetivos e acionáveis pelas equipes de desenvolvimento público.

---

## 4. Objetivos

### 4.1 Objetivo Geral
Desenvolver e executar um pipeline automatizado e reprodutível em Node.js e TypeScript capaz de auditar a conformidade de acessibilidade digital (WCAG 2.1/2.2 e eMAG) e métricas básicas de desempenho em portais públicos brasileiros reais, gerando evidências empíricas e recomendações técnicas de remediação.

### 4.2 Objetivos Específicos
1. Mapear e configurar um conjunto representativo de 6 portais públicos das esferas municipal, estadual e federal.
2. Implementar um motor de auditoria headless baseado em Playwright e \`axe-core\` com coleta automática de violações por severidade, tempos de carregamento e capturas de tela em resoluções desktop (\`1366x768\`) e mobile (\`360x800\`).
3. Consolidar os dados coletados em relatórios estruturados em JSON e Markdown, identificando os gargalos mais recorrentes e seus impactos reais para usuários com deficiência.
4. Disponibilizar um guia técnico prático ("Antes e Depois") em HTML5, CSS e WAI-ARIA para apoiar a correção das não conformidades encontradas.

---

## 5. Metodologia (Ciclo PDCA)

O projeto foi conduzido segundo o ciclo de melhoria contínua **PDCA**:

- **Plan (Planejamento):** Definição do escopo normativo (tags \`wcag2a\`, \`wcag2aa\`, \`wcag21a\`, \`wcag21aa\`, \`wcag22aa\` e \`best-practice\`), seleção de métricas de desempenho via Performance Navigation Timing API (\`DOMContentLoaded\`, \`Load\`, requisições e peso transferido) e escolha dos 6 portais públicos de alto impacto cidadão.
- **Do (Execução):** Desenvolvimento modular da aplicação \`wcag-public-audit\` em TypeScript, contemplando isolamento de falhas por alvo, captura de screenshots desktop/mobile, persistência bruta em JSON e geração automatizada dos relatórios.
- **Check (Verificação):** Execução real do pipeline em **${executionDate}**, tabulação quantitativa das violações por nível de impacto (\`critical\`, \`serious\`, \`moderate\`, \`minor\`) e análise qualitativa dos trechos HTML/CSS extraídos do DOM.
- **Act (Ação):** Publicação do código-fonte aberto, consolidação do guia de remediação técnica com exemplos reais de correção e entrega da documentação acadêmica e técnica para disseminação junto à comunidade e equipes de TI pública.

---

## 6. Arquitetura e Engenharia de Software

A solução adota arquitetura modular em camadas com tipagem estrita em **TypeScript** sobre **Node.js**, executada via \`tsx\` para agilidade e reprodutibilidade:

1. **Camada de Configuração (\`src/config/targets.ts\`):** Centraliza os metadados dos portais alvo, esfera administrativa, timeouts resilientes e URLs de fallback.
2. **Núcleo de Auditoria (\`src/core/auditor.ts\`):** Orquestra instâncias headless do Chromium via **Playwright**, intercepta respostas HTTP para contabilização de requisições/volume transferido, extrai métricas da *Performance Navigation Timing API*, executa a engine **\`@axe-core/playwright\`** e gera evidências visuais em desktop (\`1366x768\`) e mobile (\`360x800\`). Falhas de rede, timeouts ou eventuais bloqueios são tratados individualmente sem interromper o pipeline.
3. **Núcleo de Análise (\`src/core/analyzer.ts\`):** Agrega os resultados brutos em indicadores consolidados, ranqueia as 5 violações mais recorrentes e associa cada problema a explicações de impacto cidadão e padrões de correção WCAG/eMAG.
4. **Camada de Relatórios (\`src/reporters/\`):** Materializa o relatório técnico comparativo (\`RELATORIO_AUDITORIA_WCAG.md\`) e o documento acadêmico PEX (\`ENTREGA_PEX_ACESSIBILIDADE.md\`) diretamente a partir dos dados empíricos da execução.

---

## 7. Resultados e Evidências Empíricas

Na execução realizada em **${executionDate}**, dos **${analysis.totalConfigured}** portais públicos configurados, **${analysis.totalAuditedSuccess}** foram auditados com êxito e **${analysis.totalAuditedError}** apresentaram indisponibilidade ou restrição de acesso automatizado.

### 7.1 Síntese Quantitativa da Execução
- **Total de regras violadas (soma dos portais auditados):** ${analysis.totalsByRule.total} ocorrências (${analysis.totalsByRule.critical} críticas, ${analysis.totalsByRule.serious} sérias, ${analysis.totalsByRule.moderate} moderadas e ${analysis.totalsByRule.minor} menores).
- **Concentração em severidade alta (Críticas + Sérias):** ${criticalAndSeriousRules} ocorrências de regras, impactando **${criticalAndSeriousNodes}** elementos DOM (de um total geral de **${analysis.totalsByNode.total}** elementos com barreiras).
- **Desempenho médio observado:** Tempo médio de \`Load\` de **${formatMs(analysis.averages.loadMs)}**, \`DOMContentLoaded\` médio de **${formatMs(analysis.averages.domContentLoadedMs)}**, média de **${analysis.averages.requestCount} requisições** e **${formatBytes(analysis.averages.transferSizeBytes)}** transferidos por página inicial.

### 7.2 Quadro Consolidado por Portal
| Portal | Esfera | Tempo Load | Regras Críticas | Regras Sérias | Total Regras (Nós Afetados) |
| :--- | :--- | ---: | ---: | ---: | ---: |
${tableRows}

### 7.3 Principais Padrões de Violação Identificados
${top3Text}

### 7.4 Artefatos Gerados no Repositório
- **Relatórios brutos individuais (JSON):** \`output/json/<slug>.json\`
- **Evidências visuais (Desktop \`1366x768\` e Mobile \`360x800\`):** \`output/screenshots/<slug>-desktop.png\` e \`output/screenshots/<slug>-mobile.png\`
- **Relatório técnico consolidado e guia de correção:** [RELATORIO_AUDITORIA_WCAG.md](RELATORIO_AUDITORIA_WCAG.md)

---

## 8. Considerações Finais

Os resultados empíricos demonstram que portais públicos brasileiros de alta relevância cidadã ainda apresentam barreiras técnicas recorrentes de acessibilidade — sobretudo relacionadas a contraste, semântica de elementos interativos, rotulagem de formulários e alternativas textuais — que comprometem a autonomia de pessoas com deficiência e o cumprimento pleno da Lei nº 13.146/2015 e do eMAG.

Ao automatizar a verificação com \`Playwright\` e \`axe-core\` em um fluxo reproduzível de Engenharia de Software, este Projeto de Extensão entrega não apenas um diagnóstico situacional mensurável, mas uma ferramenta prática de verificação contínua capaz de ser integrada a pipelines de CI/CD de órgãos públicos (alinhada ao ODS 9) para promover inclusão digital efetiva e redução das desigualdades no acesso a direitos (ODS 10).
`;

  await fs.writeFile(reportPath, content, 'utf-8');
  return reportPath;
}
