---
ticket: 31008
url: https://app.tarefy.com/task/31008
title: "Scroll Mobile - Ver mais Cores"
client: "Lojas Torra"
classification: ajuste
status: aguardando-validacao
opened_at: 2026-10-30
analyzed_at: 2026-11-05
analysis_commit:
related: []
---

# #31008 — Scroll Mobile - Ver mais Cores

## Solicitação inicial

Ana Toy (cliente) relata que, no mobile, ao clicar em "Ver mais cores", a página de trás continua rolando enquanto o drawer "Resultado do Filtro" está aberto. Ela diz que o comportamento estava correto após o Go Live.

Anexo: `ScreenRecording_10-30-2026_12-27-19_1.mp4` (iPhone, Safari, 16 s), no comentário do cliente de 2026-10-30.

## Contexto relevante

- Comentários do cliente: Arthur Lopes Torres (agência) pediu página e vídeo ou print, e não reproduziu o problema no Android. Ana Toy enviou o vídeo no mesmo dia. O vídeo mostra o problema em dois produtos.
- Comentários internos: resumo do vídeo e orientação ao desenvolvedor, publicados em 2026-11-05 (ver "Comentário interno no Tarefy").
- Páginas afetadas: categoria "Leve 3 Pague 2 Feminino, Masculino e Infantil - Black" (`https://www.lojastorra.com.br`, PLP) e os cards com o botão "Ver mais cores".
- Demandas relacionadas: não identificadas. Pesquisar tickets anteriores de Go Live e de drawer de similares.

## Classificação

**Ajuste**

- Justificativa: comportamento que a cliente considera correto após o Go Live e que parou de funcionar. Trata-se de conserto de entrega nossa, desde que o Go Live seja dentro de 3 meses antes da abertura (2026-10-30). Se o Go Live foi antes de 2026-07-30, o ticket vira evolução.
- Demanda original: não identificada. Confirmar a data do Go Live e o commit ou o ticket que criou o drawer de similares.
- Estava previsto no escopo original: desconhecido.

## Prognóstico

- Diagnóstico: a página de fundo continua rolando com o drawer "Ver mais cores" aberto. Hipótese a validar: o bloqueio de scroll do framework (`:root:has(.drawer-toggle:checked)` com `--page-overflow: hidden`, em `src/styles.generated.css`) e a trava extra do `ModalSimilars` (`overflow-hidden` no `html`) não seguram o scroll no iOS Safari. Não foi reproduzido em aparelho nem em emulação.
- Onde atuar:
  - `src/components/common/product-card/similars-drawer/index.tsx` (`ModalSimilars`, `SimilarsDrawerContent`)
  - `src/components/ui/Drawer.tsx` (wrapper usado pelo drawer; `sideClassName` é a prop para o contêiner de scroll)
  - `src/components/common/product-card/modal-buy/index.tsx` (mesma trava com `overflow-hidden` no `html`; não é o problema reportado, mas usa o mesmo padrão)
  - `src/styles.generated.css` é gerado pelo build: não editar à mão.
- Como atuar: depois da aprovação do plano, testar no iPhone real a trava atual, o drawer do menu mobile (usa `Drawer` com `sideClassName`) e o drawer de similares. Se o menu não tiver o mesmo problema, a diferença está no `ModalSimilars`. A correção deve ficar só no comportamento de scroll (sem mudar a lógica de cores e de similares).
- Riscos: mudança na trava de scroll pode afetar outros drawers e o modal de compra rápida (`ModalBuy`). Testar os três.
- Estimativa: a definir após a reprodução no aparelho.
- Dúvidas em aberto:
  - Qual versão do iOS a cliente usa?
  - Qual é a data exata do Go Live?
  - O menu mobile e o carrinho apresentam o mesmo problema?

### Revisado em 2026-11-09

A hipótese foi confirmada no código. O painel do drawer usava `position: fixed`, fora do fluxo do `.drawer-side`, e o gesto de toque passava para a página. Menu e carrinho não usam esse `fixed`.

### Revisado em 2026-11-09 (fechamento)

A trava com `position: fixed` no `body` e `scrollTo` ao fechar mandava a página ao topo e, por causa de `scroll-behavior: smooth` no `html`, rolava de volta até a posição anterior. Essa trava em JavaScript foi removida. O gesto fica no drawer só com CSS, em `tailwind.css` (classe `similars-drawer`): `touch-action: none` no painel e no overlay, `touch-action: pan-y` e `overscroll-behavior: contain` na lista de cores. No localhost, fechar o drawer manteve o `scrollY` (1100 antes, durante e depois).

## Desenvolvimento

| Commit | Data | Resumo |
|--------|------|--------|
| pendente de commit | 2026-11-09 | Trava o scroll da página atrás do drawer Ver mais cores só com CSS (`tailwind.css`, classe `similars-drawer`). Sem JavaScript no fechamento. |

## Validação

| Data | Pergunta | Resposta |
|------|----------|----------|
| 2026-11-09 | O problema foi resolvido? | Resolvido. Em seguida a pessoa usuária apontou que, ao fechar, a página ia ao topo e voltava. |
| 2026-11-09 | O fechamento ficou parado? | Ajuste em CSS feito. No localhost, em desktop e celular (emulado), o `scrollY` ficou igual ao fechar nas rodadas de 1100 e 900/1400. Em uma rodada, com `scroll-behavior` forçado para `auto`, o `scrollY` foi a 0 logo após fechar; não foi reproduzido depois. Gesto de toque real no iPhone não testado. Aguardando confirmação na tela da pessoa usuária. |

## Uso de IA

Estimativa a partir dos transcripts do Cursor (`ai-usage.mjs`); tokens são um piso (caracteres visíveis / 4).

| Chat | Fase | Última atividade | Turnos | Ferramentas | Tokens (est.) |
|------|------|------------------|--------|-------------|---------------|
| 64b2b464 | análise | 2026-11-05 | 8 | 79 | ~14.600 |
| 142a5952 | análise | 2026-11-06 | 1 | 9 | ~230 |
| 1f69e772 | análise | 2026-11-06 | 1 | 102 | ~10.200 |

Total registrado: 3 chats, 10 turnos, 190 chamadas de ferramenta, ~25.000 tokens. O chat deste desenvolvimento ainda não entrou na contagem. Custo real (dashboard do Cursor): não informado.

## Comentário interno no Tarefy

Só depois do aceite. Invisível para o cliente. O texto informa que veio de ferramenta automática de IA.

| Data | ID do comentário | Resumo |
|------|------------------|--------|
| 2026-11-05 | 4396068 | Resumo do vídeo (criado e editado 2 vezes para espaçamento) |
| 2026-11-05 | 4396069 | Orientação ao desenvolvedor. Editado em 2026-11-05: a trava de scroll já existe no CSS; a hipótese mais provável é o gesto de toque no iOS Safari. |

## Linha do tempo

- 2026-10-30 — Ticket aberto. Arthur Lopes Torres pediu página e vídeo ou print. Ana Toy enviou o vídeo no mesmo dia.
- 2026-11-05 — Análise iniciada. Repositório confirmado como o da Lojas Torra; classificação ajuste confirmada pela pessoa usuária.
- 2026-11-05 — Comentários internos de resumo do vídeo e de orientação publicados (depois editados para espaçamento).
- 2026-11-05 — Investigação em código: trava de scroll do framework já existe (`:root:has(.drawer-toggle:checked)`). Hipótese do WebKit segue sem reprodução.
- 2026-11-05 — Comentário interno 4396069 editado: a correção deixa de ser travar o `body`. A hipótese mais provável é o gesto de toque no iOS Safari. O comentário 4396068 (resumo do vídeo) permanece, porque descreve o que foi gravado e não traz causa.
- 2026-11-09 — Plano aceito e ajuste feito em `src/components/common/product-card/similars-drawer/index.tsx`. No localhost (mobile e desktop) o drawer abre alinhado à direita, a página não rola enquanto ele está aberto e a posição volta ao fechar. Código pendente de commit. Comentário interno do desenvolvimento não enviado, por escolha da pessoa usuária.
- 2026-11-09 — Validação: a pessoa usuária confirmou que o problema foi resolvido.
- 2026-11-09 — A pessoa usuária relatou que, ao fechar, a página ia ao topo e depois rolava de volta. A trava em JavaScript foi removida. O bloqueio do gesto ficou só no CSS de `tailwind.css`. No localhost o scroll permaneceu no mesmo ponto ao fechar.
- 2026-11-09 — A abertura do drawer voltou a deslizar. O painel entra no DOM já aberto, então o CSS usa `@starting-style` com `translate: 100%` para a transição de 0.3s. No localhost o painel saiu da direita até a posição final em cerca de 240 ms.
