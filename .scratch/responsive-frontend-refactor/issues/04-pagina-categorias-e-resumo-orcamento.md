# 04: Página de Categorias responsiva: resumo de Orçamento, cartões e ações

**What to build:** Tornar a página de **Categoria**s confortável em celulares, tablets e desktops: no mobile, destacar o cartão de saldo **Restante** em largura total no topo seguido de **Total Orçado** e **Total Gasto** lado a lado para revelar os cartões de **Categoria** já na primeira dobra; exibir o botão do **Simulador de Orçamento** com ícone e rótulo permanentes em telas touch ou menores que `64rem` (preservando a expansão por hover apenas em desktop com mouse); adaptar a grade de cartões de **Categoria** de forma fluida sem cortes; e garantir alvos de toque confortáveis nas ações de editar, **Reabastecimento** e excluir, mantendo clara a proteção de **Categoria Padrão**.

**Blocked by:** 01: Fundação CSS responsiva, container principal e hook de breakpoint

**Status:** ready-for-agent

- [ ] Em `< 40rem`, os cartões de resumo de **Orçamento** são organizados via CSS Grid com **Restante** em largura total na primeira linha e **Total Orçado** e **Total Gasto** lado a lado (`1fr 1fr`) na segunda linha, revelando os cartões de **Categoria** na primeira dobra sem rolagem horizontal a partir de `22.5rem`.
- [ ] Em tablet retrato (`40rem` a `63.99rem`), os cartões de resumo de **Orçamento** formam uma grade equilibrada de duas colunas com o terceiro cartão ocupando a linha completa; em `>= 64rem`, permanecem três colunas iguais preservando a identidade visual atual.
- [ ] O botão do **Simulador de Orçamento** exibe ícone e rótulo permanentemente por padrão em dispositivos touch e em `< 64rem`, restringindo o efeito de colapso/expansão por hover exclusivamente a `@media (min-width: 64rem) and (hover: hover) and (pointer: fine)`.
- [ ] A grade de cartões de **Categoria** adapta o número de colunas de forma fluida (uma coluna no mobile, múltiplas colunas progressivamente em telas maiores) sem larguras mínimas rígidas que causem corte ou estouro em `22.5rem`.
- [ ] Os botões de ação de cada cartão de **Categoria** (editar, **Reabastecimento** e excluir) e o botão de nova **Categoria** possuem alvos de toque confortáveis (mínimo de `2.75rem`), e a indicação de proteção contra edição e exclusão de **Categoria Padrão** permanece legível em todas as faixas de tela.
- [ ] Todos os estilos da página de **Categoria**s, resumo de **Orçamento** e lista/cartões seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Testes de integração da página de **Categoria**s verificam a exibição dos três cartões de resumo (**Restante**, **Total Orçado**, **Total Gasto**), as ações de editar, excluir e **Reabastecimento**, e a proteção de **Categoria Padrão**.
