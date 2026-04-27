# Referência de migração (preencher)

Após alterar seções em **`cms/faststore/sections.ts`**: **`bun run gens`** atualiza só o `sections.json` local; **`bun run sync`** faz `gens` + **`faststore cms-sync`**. Comandos completos: **`README.md`** na raiz do repositório.

## Componentes Preact → React

| Componente (Deco / caminho)                                               | Componente (Fast Store)            | Paridade de layout OK?                                                         |
| ------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| `site/sections/Footer/Footer.tsx` → `$store/components/footer/Footer.tsx` | `src/components/footer/Footer.tsx` | Sim (mobile colapsáveis + desktop em colunas; Konfidency / parceiros mantidos) |

## Conteúdo `.deco` → mocks → CMS manual

| Seção / bloco                                                         | Arquivo ou trecho em `.deco`   | Arquivo de mock neste repo                                   | Campos a replicar no CMS VTEX                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Footer (`Footer - 01` em `/live/release`)                             | Bloco público homônimo na Deco | `src/components/footer/footer.mock.ts` (`FOOTER_MOCK`)       | `FooterSchema`: incluir **`sectionProps`** (`SectionSchema`); logo via **`useGlobalConfig`**; `paymentMethods[].image` → **`media-gallery`**; `seo`, `card.benefits`, `sac` → **`draftjs-rich-text`**; ver skill                                                                                                                          |
| Benefits (`Benefits - 01`…`03`, `site/sections/Content/Benefits.tsx`) | Blocos homônimos no release    | `src/components/benefits/benefits.mock.ts` (`BENEFITS_MOCK`) | `BenefitsSchema`: **`sectionProps`**; **`layout.variation`** `default` / `Color reverse` / `With border`; **`carouselIntervalSeconds`** (ex‑`interval`); itens: **`icon`** (sprite), **`richText`** (`draftjs-rich-text`), **`footnotes`** (ex‑`label[]`), **`title`**, **`description`**, **`link`**, **`iconWidth`** / **`iconHeight`** |

## Assets

| Origem (Deco) | Destino (`public/` ou URL no CMS) |
| ------------- | --------------------------------- |
|               |                                   |
