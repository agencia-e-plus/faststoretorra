---
name: deco-to-faststore-migration
description: >-
    Migra a loja Lojas Torra de Deco (deco-sites/lojastorra-2) para este Fast
    Store: (1) portar componentes Preact → React preservando layout, preferindo
    SchemaDrivenComponent; (2) extrair conteúdo CMS da pasta .deco e mockar em
    código até o preenchimento manual do CMS VTEX. Use em migração Deco → Fast
    Store, portar seções, Preact/React, mocks de CMS ou conteúdo .deco.
---

# Migração Deco → Fast Store (Lojas Torra)

**Origem:** repositório privado `deco-sites/lojastorra-2` — clone apenas via SSH: `git clone git@github.com:deco-sites/lojastorra-2.git`

**Destino:** este monorepo (React / VTEX Fast Store).

---

## 1) Migrar componentes (Preact → React)

### Objetivo

Levar o código do componente da Deco (**Preact**) para este projeto (**React**), de modo que **a aparência e o layout permaneçam os mesmos** (mesma hierarquia DOM, classes, espaçamentos e comportamento visual).

### Modelo preferido: `SchemaDrivenComponent`

Sempre que fizer sentido:

1. Tipar as props do componente.
2. Expor **`Componente.schema`** (JSON Schema alinhado às props) para o Headless CMS.
3. Registrar a seção em **`cms/faststore/sections.ts`** e rodar **`bun run gens`** (ver `README.md` na raiz).

Tipagem global: `SchemaDrivenComponent` em `src/typings/types.d.ts`.

### Props e contrato de dados

- A **interface de props pode ser alterada** (renomear campos, achatar objetos, tipos mais estritos) se isso simplificar o schema ou o uso no Fast Store.
- **Restrição:** o componente deve **continuar renderizando como na Deco** (paridade visual). Ajustes só de implementação, não de desenho da interface, salvo se o time decidir refino visual explícito.

### Adaptações comuns Preact → React

| Tema                    | Orientação                                                                                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Imports                 | `preact`, `preact/hooks` → `react` (e `react-dom` quando necessário). Evitar dependências Preact-only.                                                   |
| JSX                     | Em React, usar `className` (não `class`). Garantir `key` em listas.                                                                                      |
| Tipos                   | `FunctionComponent` / props explícitas; alinhar ao padrão dos outros componentes em `src/components/`.                                                   |
| Rotas / loaders (Fresh) | O componente migrado é só UI + props; lógica de rota fica nas páginas/overrides Fast Store, não copiar acoplamento Deno/Fresh para dentro do componente. |
| Estado e efeitos        | Reescrever com APIs React (`useState`, `useEffect`, etc.) equivalentes aos hooks Preact.                                                                 |

### Checklist do componente

```
- [ ] Imports e JSX válidos para React
- [ ] Layout e estilos equivalentes à Deco (referência visual ou DOM)
- [ ] Schema + SchemaDrivenComponent quando aplicável
- [ ] Entrada em cms/faststore/sections.ts + bun run gens
```

---

## 2) Migrar conteúdo de CMS (pasta `.deco` → mocks em código)

### Onde está o conteúdo na Deco

No repositório Deco, o conteúdo que alimenta seções e componentes fica na pasta **`.deco`** na **raiz** do projeto (arquivos geridos pelo ecossistema Deco — não versionar cópia integral no Fast Store sem necessidade; **ler** do clone do `lojastorra-2` durante a migração).

### Limitação

**Não existe** fluxo automático confiável para enviar esse conteúdo direto ao **CMS do Fast Store (VTEX)**. O caminho suportado nesta migração é **intermediário em código**.

### Estratégia: mockar em código

1. **Inspecionar** `.deco` no clone do `lojastorra-2` e identificar blocos que correspondem a cada seção/componente (textos, imagens, listas, flags).
2. **Extrair** os valores necessários para as props do componente React (ou para o formato que o schema definir).
3. **Definir mocks no código**, por exemplo:
    - constante exportada (`DEFAULT_*`, `mockSectionX`) em arquivo dedicado, ex. `*.mock.ts` ao lado do componente; ou
    - **valores default** nas props / no schema (`default` nos campos do schema), quando fizer sentido para o CMS.
4. **Usar esses mocks como fonte única** até o CMS VTEX estar preenchido: páginas ou seções passam as props a partir do mock (ou mesclam mock + CMS quando o projeto passar a ler só do CMS).
5. **Documentar** na [reference.md](reference.md) (ou comentário breve no mock) a correspondência **bloco `.deco` → arquivo de mock → nome da seção no CMS**, para o usuário replicar manualmente no admin depois.

### Depois do mock

Quando o usuário **preencher o CMS Fast Store** com os mesmos dados:

- Remover ou desativar o caminho “só mock” (deixar o componente consumir **apenas** dados vindos do CMS, conforme o padrão do starter).
- Manter o arquivo de mock opcionalmente como **referência** ou apagar se redundante.

### Checklist CMS

```
- [ ] Conteúdo relevante localizado em .deco no repo Deco
- [ ] Valores extraídos e espelhados em mocks/defaultProps alinhados ao schema
- [ ] reference.md atualizado para cópia manual no CMS VTEX
- [ ] Transição: desligar mock quando o CMS estiver populado
```

---

## Comandos úteis (este repositório)

- **`bun run gens`** — gera `cms/faststore/sections.json` a partir de `sections.ts` e executa `faststore cms-sync`.
- **`bun run sync`** — só `cms-sync`, sem regerar o JSON.

Detalhes: **`README.md`** na raiz.
