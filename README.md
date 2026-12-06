# wcag-public-audit

Pipeline automatizado de auditoria de acessibilidade digital (**WCAG 2.1/2.2** e **eMAG**) e métricas básicas de desempenho em portais públicos brasileiros, desenvolvido em **Node.js + TypeScript** com **Playwright** e **`@axe-core/playwright`**.

Projeto estruturado como entregável técnico e acadêmico de Engenharia de Software para Projeto de Extensão Universitária (PEX), alinhado aos **ODS 9** (Indústria, Inovação e Infraestrutura) e **ODS 10** (Redução das Desigualdades) da ONU e à Lei Brasileira de Inclusão (Lei nº 13.146/2015, Art. 63).

## Estrutura do Projeto

```text
wcag-public-audit/
├── src/
│   ├── config/
│   │   └── targets.ts          # Lista de portais públicos brasileiros auditados
│   ├── core/
│   │   ├── auditor.ts          # Motor Playwright + @axe-core/playwright + métricas de rede/performance
│   │   └── analyzer.ts         # Consolidador de severidades, top violações e guia de remediação
│   ├── reporters/
│   │   ├── markdownReporter.ts # Gera output/RELATORIO_AUDITORIA_WCAG.md
│   │   └── academicReporter.ts # Gera output/ENTREGA_PEX_ACESSIBILIDADE.md
│   └── index.ts                # Entrypoint CLI do pipeline
├── output/
│   ├── json/                   # Saídas JSON individuais por portal
│   ├── screenshots/            # Capturas de tela Desktop (1366x768) e Mobile (360x800)
│   ├── RELATORIO_AUDITORIA_WCAG.md
│   └── ENTREGA_PEX_ACESSIBILIDADE.md
├── package.json
├── tsconfig.json
└── README.md
```

## Requisitos e Instalação

- **Node.js** >= 20
- **npm** ou **pnpm**

Instale as dependências e o navegador Chromium do Playwright:

```bash
npm install
npx playwright install chromium
```

## Execução

Para executar a auditoria completa nos 6 portais configurados e gerar todos os artefatos em `output/`:

```bash
npm run audit:run
```

Para validar a tipagem TypeScript sem emitir arquivos:

```bash
npm run typecheck
```

## O que o Pipeline Coleta e Gera

1. **Métricas de Desempenho e Rede:** `DOMContentLoaded`, `Load` (via Performance Navigation Timing API), total de requisições HTTP e volume transferido em bytes.
2. **Varredura de Acessibilidade (`axe-core`):** Regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` e `best-practice`, classificadas por impacto (`critical`, `serious`, `moderate`, `minor`) com seletores CSS e trechos HTML afetados.
3. **Evidências Visuais:** Screenshots em resolução desktop (`1366x768`) e mobile (`360x800`).
4. **Relatórios Consolidados:**
   - `output/RELATORIO_AUDITORIA_WCAG.md`: Quadro comparativo, Top 5 violações recorrentes e guia técnico Antes/Depois em HTML/CSS/ARIA.
   - `output/ENTREGA_PEX_ACESSIBILIDADE.md`: Documento acadêmico pronto para entrega com ciclo PDCA e dados empíricos da execução.
