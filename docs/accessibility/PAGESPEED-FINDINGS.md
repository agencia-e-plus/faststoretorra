# PageSpeed / Lighthouse — Acessibilidade, Boas Práticas e Navegação Agêntica

Relatório de triagem do PageSpeed Insights sobre a home (`torratorra.com.br`), com o que foi
corrigido em código e o que ficou pendente de decisão.

Branch: `galegoqa` · Triagem: 2026-09-14

---

## 1. Corrigido nesta branch

| #   | Auditoria                                                                                                                           | Causa raiz                                                                                                                                                                                                                                                                             | Correção                                                                                                                                                                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | _Os elementos de formulário não têm etiquetas associadas_ (~15 ocorrências)                                                         | `src/components/ui/Drawer.tsx` — o `<input type="checkbox" class="drawer-toggle">` é só o **estado CSS** do drawer. O daisyUI o esconde com `opacity: 0` + tamanho zero, **não** com `display: none`, então ele permanece na árvore de acessibilidade e é focável, sem nome acessível. | `aria-hidden="true"` + `tabIndex={-1}` no input. O `<label htmlFor>` do overlay continua fechando o drawer (comportamento nativo de HTML, não afetado por `aria-hidden`).                                                                  |
| 2   | _Os links não têm um nome compreensível_ (2 ocorrências)                                                                            | `FooterCopyrightPartners.tsx` — links dos parceiros contêm apenas um `<svg>` de sprite externo, que não expõe `<title>` e portanto não gera nome acessível.                                                                                                                            | `aria-label` em cada `<a>` ("Agência e-Plus (abre em nova aba)" / "VTEX (abre em nova aba)").                                                                                                                                              |
| 3   | _A árvore de acessibilidade não está bem estruturada_ (agêntica)                                                                    | Todos os ícones do site usam `<Icon>` → `<svg><use href="/sprites.svg#…"/></svg>`, sem `aria-hidden`, poluindo a árvore com nós anônimos.                                                                                                                                              | `src/components/ui/Icon.tsx` passou a marcar o ícone como decorativo (`aria-hidden` + `focusable="false"`) **quando** o chamador não informa `role` / `aria-label` / `aria-labelledby` / `aria-hidden`. Uso explícito continua respeitado. |
| 4   | _As listas não contêm apenas elementos `<li>`_                                                                                      | Três `<ul>` de dots de carrossel tinham `<Dot>` (um `<div>`) como filho direto.                                                                                                                                                                                                        | Cada dot passou a ser envolvido por `<li>`: `product-shelf/ProductShelf.tsx`, `search-result/empty-search/index.tsx`, `product-details/gallery/index.tsx`.                                                                                 |
| 5   | _(mesma auditoria)_ `<ul>` aninhado dentro de `<ul>`                                                                                | Em `product-details/gallery/index.tsx`, o `<ul>` dos dots estava **dentro** do `<Slider>` (que renderiza `<ul>`).                                                                                                                                                                      | O `<ul>` dos dots foi movido para fora do `<Slider>`, como irmão. O posicionamento não muda: o dots é `absolute` e o offset parent continua sendo a `div.relative` acima.                                                                  |
| 5b  | _(mesma auditoria)_ — **20 ocorrências extras**, encontradas ao inspecionar o DOM renderizado, não visíveis no recorte do relatório | Os três dropdowns do header (`header/user/index.tsx` ×2, `header/wishlist/index.tsx`) tinham a seta decorativa do tooltip como `<div>` filho direto do `<ul>`.                                                                                                                         | A seta foi movida para dentro do primeiro `<li>` e marcada com `aria-hidden="true"`. O `<li>` é `position: static`, então o offset parent da seta continua sendo o `<ul>` — renderização idêntica.                                         |
| 5c  | _Árvore de acessibilidade_ (agêntica)                                                                                               | `header/menu/desktop/index.tsx` — o `<svg>` inline de destaque do item de menu (não passa pelo `<Icon>`, então a correção nº 3 não o alcança).                                                                                                                                         | `aria-hidden="true"` + `focusable="false"`. O nome acessível do link continua vindo do `<span>` com o texto.                                                                                                                               |
| 6   | _O arquivo `llms.txt` não segue as recomendações_ — "o arquivo não parece conter links" (agêntica)                                  | `public/llms.txt` era texto plano (`Nome: https://…`); a spec do llms.txt exige **Markdown** com links no formato `[Nome](url)`.                                                                                                                                                       | Reescrito em Markdown: H1 com o nome da loja, blockquote de resumo, seções `##` com listas de links Markdown. Conteúdo factual preservado.                                                                                                 |

### Observação sobre o `llms.txt`

Além do formato, dois dados estavam desatualizados e foram corrigidos:

- **Plataforma**: dizia `deco.cx (framework: Fresh/Deno)`. A loja hoje é **VTEX FastStore (Next.js)**
  com o CMS Deco acoplado via adapter (`src/server/deco-cms-adapter.ts`).
- **Última atualização**: "Janeiro 2025" → "setembro de 2026".

Os links continuam apontando para `www.lojastorra.com.br`, que é o `storeUrl` canônico em
`discovery.config.js`. O relatório foi rodado em `torratorra.com.br` (ambiente de QA), então essa
divergência é esperada e **não** deve ser "corrigida".

---

## 2. Pendente de decisão — contraste de cor

**Decisão registrada: não alterar os tokens de marca por ora.** As falhas abaixo permanecem no
relatório. A correção depende de aval de design/cliente, porque os dois tokens envolvidos são cores
de marca definidas em `tailwind.css` (`@theme`) e usadas em todo o site.

### 2.1 `--color-neutral-2` = `#8e8d8d`

| Superfície                          | Contraste  | Mínimo WCAG AA | Situação |
| ----------------------------------- | ---------- | -------------- | -------- |
| sobre branco `#ffffff`              | **2.99:1** | 4.5:1          | ✗        |
| sobre `--color-neutral-5` `#f8f8f8` | **2.87:1** | 4.5:1          | ✗        |

Elementos reprovados que usam este token (4 das 7 falhas do relatório):

- Barra de benefícios do topo — "Rápido, grátis e fácil: compre" / "no site e retire na Loja Torra"
  (`sections/benefits/Benefits.tsx`, `text-neutral-2 text-sm` sobre `bg-neutral-5`)
- "Ver tudo" da vitrine (`sections/product-shelf/ProductShelf.tsx`)
- "FORMAS DE PAGAMENTO" e "REDES SOCIAIS" no rodapé

**Correção sugerida quando aprovada:** `#8e8d8d` → **`#727272`**, que atinge 4.61:1 sobre branco e
4.51:1 sobre `#f8f8f8` — passa nas duas superfícies. É um escurecimento discreto, sem mudança de
matiz. Alcance: 38 ocorrências em 21 arquivos, todas pelo utilitário `text-neutral-2`, então basta
trocar o valor do token em `tailwind.css` e rodar `bun run tailwind`.

### 2.2 `--color-primary-700` = `#ff5101` (laranja da marca)

| Uso                              | Contraste  | Mínimo WCAG AA                     | Situação |
| -------------------------------- | ---------- | ---------------------------------- | -------- |
| texto laranja sobre branco       | **3.26:1** | 4.5:1 (texto < 18.66px em negrito) | ✗        |
| texto branco sobre fundo laranja | **3.26:1** | 4.5:1                              | ✗        |

Elementos reprovados (3 das 7 falhas):

- Preço do produto — `text-primary-700 text-lg font-bold` (18px negrito fica **abaixo** do limiar de
  "texto grande", que é 18.66px em negrito, então o mínimo exigido é 4.5:1 e não 3:1)
- Botão "Cadastrar" da newsletter — texto branco sobre `bg-primary-700`
  (`sections/newsletter/Newsletter.tsx`)

**Opções quando houver aval:**

1. **Escopo cirúrgico (recomendado):** trocar apenas os usos em **texto** e **fundo de botão** para
   `--color-primary-500` `#cc4101`, que dá **4.86:1** — passa nos dois casos. O `#ff5101` continua
   em elementos decorativos (dots ativos, bordas, ícones), onde o mínimo é 3:1 e ele já passa.
2. **Global:** escurecer `--color-primary-700` para `#cc4101` em todo o site. Resolve tudo de uma
   vez, mas muda a cor de marca em toda a loja.

---

## 3. Pendente de decisão — landmark `<main>`

**Auditoria:** _"O documento não tem um ponto de referência principal"_ (categoria "Práticas
recomendadas" do bloco de acessibilidade — **não pontua** no score do Lighthouse).

**Decisão registrada: deixar de fora por ora.**

O `<main>` teria de envolver a região de seções da página, que é renderizada pelo `@faststore/core`,
não por nada em `src/`. As seções do storefront (header, seções da página, footer) chegam ao DOM como
irmãs, sem um ponto de extensão nosso em volta delas. As únicas saídas seriam:

- estender `patches/@faststore+core+4.4.0.patch` (o repo já usa `patch-package`) para injetar o
  `<main id="main">` — funciona, mas cria dívida a cada upgrade do core; ou
- confirmar, com as dependências instaladas, se o core expõe algum slot sobreponível nessa região.

Enquanto isso: `src/components/sections/link-tree/LinkTree.tsx` é a única página que já tem `<main>`.

---

## 4. Fora de escopo — mapas de origem

**Auditoria:** _"Mapas de origem ausentes no JavaScript principal grande"_ — marcada como **"Fora da
pontuação"** pelo próprio Lighthouse.

Dois itens distintos no relatório:

- `torratorra.com.br/…chunks/7877-…js` (próprio) — exigiria ligar
  `productionBrowserSourceMaps` no `next.config`, que é gerado pelo `@faststore/core`. Além do patch
  necessário, publicar source maps expõe o código-fonte da loja em produção.
- `activity-flow.vtex.com/af/af.js` — **terceiro (VTEX)**, fora do nosso controle. O erro
  `SyntaxError: Unexpected token '<'` indica que a VTEX serve um XML de erro no lugar do `.map`.

Nenhuma ação recomendada.

---

## 5. Verificação

`bun run build` (o mesmo comando do CI do WebOps) passa com exit 0. `npx tsc --noEmit` não acusa
nenhum erro nos arquivos alterados — os 41 erros restantes em `src/` são pré-existentes e ligados a
tipos de codegen (`@faststore/core/api`) e ao adapter Deco.

Contagem feita no DOM da home servida a partir do build de produção (`npx next start`, 1440×900):

| Verificação                                       | Antes | Depois |
| ------------------------------------------------- | ----- | ------ |
| `input.drawer-toggle` sem nome acessível          | 17    | **0**  |
| Links sem nome acessível                          | 2     | **0**  |
| Botões sem nome acessível                         | 0     | **0**  |
| `<ul>` / `<ol>` com filho direto que não é `<li>` | 23    | **0**  |
| `<svg>` exposto na árvore de acessibilidade       | 236   | **0**  |

Sem regressão visual nas duas mudanças de risco:

- **Dots dos carrosséis** (passaram a ser embrulhados em `<li>`): geometria idêntica — ativo
  48×5 px, inativos 16×5 px, `gap-2`, total 120 px — e o `data-active` do `SliderJS` continua
  sendo aplicado normalmente.
- **Setas dos dropdowns** (movidas para dentro do primeiro `<li>`): o `offsetParent` da seta
  continua sendo `UL.dropdown-content`, com 19×10 px, `top: −9 px` e centrada horizontalmente no
  `<ul>` — exatamente o mesmo posicionamento de antes, como esperado, já que o `<li>` é `static`.

### Erros de runtime pré-existentes (não relacionados a estas mudanças)

Ao servir o build localmente aparecem dois erros que já existiam e valem uma investigação à parte:

- `Deco CMS adapter: 404 not found (slug pt-BR/<slug>)` para várias PLPs (`havaianas`, `beira-rio`,
  `tendencias-de-moda`, `clube-torra`) — esses slugs não têm bloco correspondente em `.deco/blocks`.
- `StoreProduct.customProperties defined in resolvers, but not in schema` — um resolver da extensão
  do BFF sem o campo declarado no schema GraphQL.

---

## 6. Notas técnicas encontradas na triagem (não são falhas do relatório)

- `src/components/ui/Drawer.tsx:18` — `uniqueID = useId()` como **valor padrão de parâmetro**. O
  hook só é chamado quando `uniqueID` vem `undefined`, o que viola as regras dos hooks se o mesmo
  componente ora receber ora não receber a prop. Não causa falha de acessibilidade, mas vale
  corrigir (chamar `useId()` incondicionalmente e usar `uniqueID ?? generatedId`).
- `src/components/sections/benefits/Benefits.tsx:52` — há um `<h1 class="sr-only">Lojas Torra</h1>`
  na barra de benefícios, que aparece em **todas** as páginas. Como as páginas têm o próprio `<h1>`,
  isso gera dois `h1` por documento. Não foi sinalizado pelo Lighthouse, mas prejudica a hierarquia
  de cabeçalhos para leitores de tela e agentes.
