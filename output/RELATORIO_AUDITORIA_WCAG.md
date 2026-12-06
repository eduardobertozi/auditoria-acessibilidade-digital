# Relatório Técnico de Auditoria de Acessibilidade Digital (WCAG 2.1/2.2 & eMAG)

**Data da execução:** 06/12/2026, 15:17:48  
**Motor de auditoria:** Playwright (Chromium Headless) + `@axe-core/playwright`  
**Conjunto de regras aplicadas:** `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`

---

## 1. Resumo Executivo

- **Portais configurados:** 6 | **Auditados com sucesso:** 5 | **Indisponíveis/bloqueados:** 1
- **Total de regras WCAG/Best-Practice violadas (soma por portal):** 54 ocorrências de regras
  - **Críticas:** 7 | **Sérias:** 20 | **Moderadas:** 21 | **Menores:** 6
- **Total de elementos DOM afetados (nós):** 412 elementos
  - **Críticos:** 12 | **Sérios:** 184 | **Moderados:** 140 | **Menores:** 76
- **Tempo médio de carregamento (`load`):** 3.64 s (3644 ms)
- **Tempo médio de `DOMContentLoaded`:** 1.40 s (1400 ms)
- **Média de requisições HTTP / peso transferido:** 159 requisições / 16.46 MB

---

## 2. Tabela Comparativa por Portal

> Os valores numéricos nas colunas de severidade representam a quantidade de **regras distintas violadas** no portal segundo o `axe-core` (entre parênteses, o total de elementos DOM afetados na coluna Total).

| Portal | Tempo Load | Críticas | Sérias | Moderadas | Menores | Total |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Prefeitura de Barra Velha - SC | 8.35 s (8352 ms) | 3 | 8 | 6 | 1 | 18 (89 nós) |
| Governo do Estado de Santa Catarina | 1.60 s (1603 ms) | 0 | 3 | 4 | 1 | 8 (48 nós) |
| Portal da Transparência - Governo Federal | Erro/Timeout | - | - | - | - | Indisponível |
| Portal Gov.br | 2.94 s (2942 ms) | 1 | 2 | 4 | 1 | 8 (24 nós) |
| DETRAN Santa Catarina | 1.74 s (1740 ms) | 2 | 2 | 2 | 2 | 8 (77 nós) |
| Portal de Dados Abertos | 3.58 s (3581 ms) | 1 | 5 | 5 | 1 | 12 (174 nós) |

### 2.1 Métricas de Rede, Performance e Evidências por Portal

| Portal | Esfera | Status | DCL | Requisições | Peso Transferido | Evidências |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| Prefeitura de Barra Velha - SC | Municipal | OK (HTTP 200) | 2.21 s (2210 ms) | 113 | 10.63 MB | [JSON](json/prefeitura-barra-velha.json) · [Desktop](screenshots/prefeitura-barra-velha-desktop.png) · [Mobile](screenshots/prefeitura-barra-velha-mobile.png) |
| Governo do Estado de Santa Catarina | Estadual | OK (HTTP 200) | 1.10 s (1103 ms) | 67 | 3.59 MB | [JSON](json/governo-sc.json) · [Desktop](screenshots/governo-sc-desktop.png) · [Mobile](screenshots/governo-sc-mobile.png) |
| Portal da Transparência - Governo Federal | Federal | Falha: Bloqueio anti-bot / verificação humana detectada (HTTP 202) em https://portaldatransparencia.gov.br/ | - | - | - | [JSON](json/portal-transparencia-federal.json) |
| Portal Gov.br | Federal | OK (HTTP 200) | 1.58 s (1577 ms) | 127 | 5.91 MB | [JSON](json/portal-gov-br.json) · [Desktop](screenshots/portal-gov-br-desktop.png) · [Mobile](screenshots/portal-gov-br-mobile.png) |
| DETRAN Santa Catarina | Estadual | OK (HTTP 200) | 1.12 s (1123 ms) | 135 | 11.92 MB | [JSON](json/detran-sc.json) · [Desktop](screenshots/detran-sc-desktop.png) · [Mobile](screenshots/detran-sc-mobile.png) |
| Portal de Dados Abertos | Federal | OK (HTTP 200) | 989 ms | 352 | 50.25 MB | [JSON](json/dados-abertos-federal.json) · [Desktop](screenshots/dados-abertos-federal-desktop.png) · [Mobile](screenshots/dados-abertos-federal-mobile.png) |

---

## 3. Top 5 Violações Mais Recorrentes e Impacto para o Cidadão

### 3.1 `region` — All page content should be contained by landmarks

- **Severidade predominante:** Moderada | **Critério:** WCAG 2.1/2.2 Critério 1.3.1 (Best Practice / eMAG)
- **Recorrência:** Presente em **5 de 5** portais auditados (Prefeitura de Barra Velha - SC, Governo do Estado de Santa Catarina, Portal Gov.br, DETRAN Santa Catarina, Portal de Dados Abertos)
- **Elementos DOM afetados:** 122 nós
- **Impacto real para o cidadão:** Impede que usuários de tecnologias assistivas pulem diretamente para o conteúdo principal (<main>), navegação (<nav>) ou rodapé (<footer>).
- **Referência oficial:** https://dequeuniversity.com/rules/axe/4.14/region?application=playwright

Exemplo capturado durante a auditoria:
```html
<!-- Seletor CSS: .owl-menu-rotativo > .owl-stage-outer -->
<div class="owl-stage-outer">
```

### 3.2 `link-name` — Links must have discernible text

- **Severidade predominante:** Séria | **Critério:** WCAG 2.1/2.2 Critério 2.4.4 / 4.1.2 (Finalidade do Link - Nível A)
- **Recorrência:** Presente em **3 de 5** portais auditados (Prefeitura de Barra Velha - SC, Governo do Estado de Santa Catarina, DETRAN Santa Catarina)
- **Elementos DOM afetados:** 73 nós
- **Impacto real para o cidadão:** Pessoas que navegam por lista de links em leitores de tela encontram links anunciados apenas como URL bruta ou "link sem texto", impedindo acesso a editais e serviços.
- **Referência oficial:** https://dequeuniversity.com/rules/axe/4.14/link-name?application=playwright

Exemplo capturado durante a auditoria:
```html
<!-- Seletor CSS: a[href$="vlibras.gov.br/"] -->
<a href="http://www.vlibras.gov.br/" target="_blank"><span class="fa fas fa-signing"></span></a>
```

### 3.3 `target-size` — All touch targets must be 24px large, or leave sufficient space

- **Severidade predominante:** Séria | **Critério:** WCAG 2.2 Critério 2.5.8 (Tamanho do Alvo Mínimo - Nível AA)
- **Recorrência:** Presente em **3 de 5** portais auditados (Portal Gov.br, DETRAN Santa Catarina, Portal de Dados Abertos)
- **Elementos DOM afetados:** 73 nós
- **Impacto real para o cidadão:** Links e controles menores que 24x24 CSS px e muito próximos entre si dificultam o acionamento por pessoas com tremores, deficiência motora, idosos ou usuários de smartphones com TalkBack.
- **Referência oficial:** https://dequeuniversity.com/rules/axe/4.14/target-size?application=playwright

Exemplo capturado durante a auditoria:
```html
<!-- Seletor CSS: .swiper-pagination-bullet-active -->
<span class="swiper-pagination-bullet swiper-pagination-bullet-active" tabindex="0" role="button" aria-label="Go to slide 1"></span>
```

### 3.4 `color-contrast` — Elements must meet minimum color contrast ratio thresholds

- **Severidade predominante:** Séria | **Critério:** WCAG 2.1/2.2 Critério 1.4.3 (Contraste Mínimo - Nível AA)
- **Recorrência:** Presente em **3 de 5** portais auditados (Prefeitura de Barra Velha - SC, Governo do Estado de Santa Catarina, Portal de Dados Abertos)
- **Elementos DOM afetados:** 16 nós
- **Impacto real para o cidadão:** Pessoas com baixa visão, daltonismo, idosos ou usuários acessando serviços públicos em telas sob luz solar intensa não conseguem ler rótulos, avisos e botões de serviço.
- **Referência oficial:** https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=playwright

Exemplo capturado durante a auditoria:
```html
<!-- Seletor CSS: .active.owl-item:nth-child(1) > .pai_li.cor_borda_1 > .menu-opt-p[title="Item: Município"][tipo="1"] > .menu-item -->
<div class="menu-item">Município</div>
```

### 3.5 `list` — <ul> and <ol> must only directly contain <li>, <script> or <template> elements

- **Severidade predominante:** Séria | **Critério:** WCAG 2.1/2.2 Critério 1.3.1 (Informações e Relações - Nível A)
- **Recorrência:** Presente em **3 de 5** portais auditados (Prefeitura de Barra Velha - SC, Governo do Estado de Santa Catarina, Portal de Dados Abertos)
- **Elementos DOM afetados:** 4 nós
- **Impacto real para o cidadão:** Quando elementos <div> ou <span> são colocados diretamente dentro de <ul> ou <ol> sem <li>, leitores de tela (NVDA/TalkBack) perdem a contagem correta de itens de menu e listas de serviços.
- **Referência oficial:** https://dequeuniversity.com/rules/axe/4.14/list?application=playwright

Exemplo capturado durante a auditoria:
```html
<!-- Seletor CSS: .menu_superior_carousel_container > ul -->
<ul class="" style="overflow-x: clip;">
```

---

## 4. Guia de Remediação Técnica (Antes e Depois)

Os exemplos abaixo apresentam padrões práticos de correção em HTML5, CSS e WAI-ARIA aplicáveis diretamente às falhas identificadas na varredura automatizada e aos requisitos essenciais da WCAG 2.2 e do eMAG 3.1.

### Conteúdo Fora de Regiões Semânticas (Landmarks ARIA/HTML5) (`region`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 1.3.1 (Best Practice / eMAG) | **Severidade:** Moderada | **Portais afetados nesta execução:** 5
- **Trecho real detectado (Prefeitura de Barra Velha - SC):** seletor `.owl-menu-rotativo > .owl-stage-outer`

**Antes (Não conforme):**
```html
<!-- Antes: blocos estruturados apenas com div genéricas -->
<div class="topo">...</div>
<div class="conteudo">...</div>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: uso de landmarks HTML5 semânticas + link pular para conteúdo -->
<a href="#conteudo-principal" class="skip-link">Ir para o conteúdo principal</a>
<header><nav aria-label="Menu principal">...</nav></header>
<main id="conteudo-principal">...</main>
<footer>...</footer>
```

> **Nota técnica:** Envolva todo conteúdo visível em landmarks (<header>, <nav>, <main>, <footer>) e forneça atalho "Ir para o conteúdo" conforme o eMAG.

### Links sem Texto Discernível ou Nome Acessível (`link-name`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 2.4.4 / 4.1.2 (Finalidade do Link - Nível A) | **Severidade:** Séria | **Portais afetados nesta execução:** 3
- **Trecho real detectado (Prefeitura de Barra Velha - SC):** seletor `a[href$="vlibras.gov.br/"]`

**Antes (Não conforme):**
```html
<!-- Antes: link contendo apenas ícone sem rótulo acessível -->
<a href="/transparencia/licitacoes" class="card-link">
  <svg viewBox="0 0 24 24"><path d="M5 12h14..."/></svg>
</a>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: aria-label no link e SVG marcado como decorativo -->
<a href="/transparencia/licitacoes" class="card-link" aria-label="Acessar portal de licitações e contratos">
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14..."/></svg>
</a>
```

> **Nota técnica:** Evite links genéricos como "clique aqui" ou links de ícone sem texto; use aria-label descritivo do destino.

### Área de Toque / Clique Abaixo do Tamanho Mínimo (WCAG 2.2) (`target-size`)

- **Referência normativa:** WCAG 2.2 Critério 2.5.8 (Tamanho do Alvo Mínimo - Nível AA) | **Severidade:** Séria | **Portais afetados nesta execução:** 3
- **Trecho real detectado (Portal Gov.br):** seletor `.swiper-pagination-bullet-active`

**Antes (Não conforme):**
```html
<!-- Antes: controles compactos de fonte/paginação com área menor que 24x24px -->
<a href="#" id="aumentar-fonte" style="padding: 2px; font-size: 12px;">A+</a>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: área mínima interativa de 24x24px (recomendado 44x44px em mobile) -->
<button type="button" id="aumentar-fonte"
  style="min-width: 32px; min-height: 32px; padding: 6px 10px; display: inline-flex; align-items: center; justify-content: center;">
  A+
</button>
```

> **Nota técnica:** A WCAG 2.2 exige alvo interativo mínimo de 24x24 CSS px (ou espaçamento livre equivalente). Para uso confortável em telas touch, adote 44x44 px.

### Contraste Insuficiente entre Texto e Plano de Fundo (`color-contrast`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 1.4.3 (Contraste Mínimo - Nível AA) | **Severidade:** Séria | **Portais afetados nesta execução:** 3
- **Trecho real detectado (Prefeitura de Barra Velha - SC):** seletor `.active.owl-item:nth-child(1) > .pai_li.cor_borda_1 > .menu-opt-p[title="Item: Município"][tipo="1"] > .menu-item`

**Antes (Não conforme):**
```html
<!-- Antes: cinza claro sobre branco (razão ~2.5:1 - reprova WCAG AA) -->
<button class="btn-servico" style="color: #9ca3af; background-color: #ffffff;">
  Emitir Guia de Pagamento
</button>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: contraste >= 4.5:1 para texto normal (razão ~7.5:1) -->
<button class="btn-servico" style="color: #1e293b; background-color: #f8fafc; border: 2px solid #0f172a;">
  Emitir Guia de Pagamento
</button>
```

> **Nota técnica:** Garanta razão mínima de 4.5:1 para textos normais e 3:1 para textos grandes (>= 18pt ou 14pt negrito) e componentes de interface.

### Estrutura Semântica Incorreta em Listas (<ul> / <ol>) (`list`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 1.3.1 (Informações e Relações - Nível A) | **Severidade:** Séria | **Portais afetados nesta execução:** 3
- **Trecho real detectado (Prefeitura de Barra Velha - SC):** seletor `.menu_superior_carousel_container > ul`

**Antes (Não conforme):**
```html
<!-- Antes: elementos não permitidos como filhos diretos de <ul> -->
<ul class="menu-servicos">
  <div class="item"><a href="/ipva">IPVA</a></div>
</ul>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: apenas <li> como filhos diretos de <ul> ou <ol> -->
<ul class="menu-servicos">
  <li class="item"><a href="/ipva">IPVA</a></li>
</ul>
```

> **Nota técnica:** Elementos <ul> e <ol> devem conter apenas <li>, <script> ou <template> como filhos diretos.

### Imagens sem Texto Alternativo (atributo alt) (`image-alt`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 1.1.1 (Conteúdo Não Textual - Nível A) | **Severidade:** Crítica | **Portais afetados nesta execução:** 2
- **Trecho real detectado (DETRAN Santa Catarina):** seletor `.sgpb-background-image-165874`

**Antes (Não conforme):**
```html
<!-- Antes: leitor de tela anuncia apenas "imagem" ou o nome do arquivo -->
<a href="/servicos/ipva">
  <img src="/assets/banner-ipva-2026.png">
</a>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: descrição objetiva da finalidade da imagem; imagens decorativas usam alt="" -->
<a href="/servicos/ipva">
  <img src="/assets/banner-ipva-2026.png" alt="Consultar e emitir guia de pagamento do IPVA 2026">
</a>
<img src="/assets/divisor-decorativo.svg" alt="" aria-hidden="true">
```

> **Nota técnica:** Imagens informativas ou funcionais exigem alt descritivo da ação/conteúdo; imagens puramente decorativas devem receber alt="" vazio.

### Botões sem Nome Acessível (aria-label ou texto interno) (`button-name`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 4.1.2 (Nome, Função e Valor - Nível A) | **Severidade:** Crítica | **Portais afetados nesta execução:** 2
- **Trecho real detectado (Prefeitura de Barra Velha - SC):** seletor `.procurar > button`

**Antes (Não conforme):**
```html
<!-- Antes: botão apenas com ícone, sem texto legível por leitor de tela -->
<button class="btn-search" onclick="abrirBusca()">
  <i class="fa fa-search" aria-hidden="true"></i>
</button>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: aria-label explícito descrevendo a ação do botão -->
<button type="button" class="btn-search" aria-label="Abrir pesquisa no portal" onclick="abrirBusca()">
  <i class="fa fa-search" aria-hidden="true"></i>
</button>
```

> **Nota técnica:** Todo <button> com apenas ícones SVG ou fontes de ícones deve possuir aria-label claro ou um <span class="sr-only"> visível apenas para tecnologias assistivas.

### Hierarquia de Cabeçalhos (Headings) Quebrada (`heading-order`)

- **Referência normativa:** WCAG 2.1/2.2 Critério 1.3.1 / 2.4.6 (Relações e Cabeçalhos - AA / Best Practice) | **Severidade:** Moderada | **Portais afetados nesta execução:** 3
- **Trecho real detectado (Prefeitura de Barra Velha - SC):** seletor `.title_politica_cookies`

**Antes (Não conforme):**
```html
<!-- Antes: salto de h1 para h4 por motivo puramente visual -->
<h1>Portal de Serviços</h1>
<h4>Destaques da Semana</h4>
```

**Depois (Conforme WCAG 2.2 / eMAG):**
```html
<!-- Depois: sequência semântica contínua estilizada via CSS -->
<h1>Portal de Serviços</h1>
<h2 class="titulo-destaque-sm">Destaques da Semana</h2>
```

> **Nota técnica:** Mantenha apenas um <h1> principal e não pule níveis hierárquicos (h1 -> h2 -> h3). Use classes CSS para ajustar tamanho visual.
