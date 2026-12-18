# 06: Seletores portaled de data e Categoria e barra de filtros responsiva em Transação

**What to build:** Melhorar drasticamente a usabilidade de busca e filtragem na página de **Transação** em telas menores: no mobile (`< 40rem`), manter o campo de busca sempre visível no topo acompanhado de um botão de filtros expansível com contador numérico de filtros ativos e ação rápida para limpar todos os filtros, organizando pares de data e de valor em duas colunas lado a lado dentro do painel aberto; a partir de `40rem`, exibir todos os filtros diretamente em grade responsiva. Garantir também que o seletor de datas abra em portal centralizado no mobile (`< 40rem`) e que o seletor múltiplo de **Categoria** abra em portal sobre a página com largura fluida sem corte por containers com overflow.

**Blocked by:** 01: Fundação CSS responsiva, container principal e hook de breakpoint

**Status:** ready-for-agent

- [ ] Em `< 40rem`, a página de **Transação** exibe o campo de busca sempre visível no topo e agrupa os filtros avançados (**Categoria**, data inicial, data final, valor mínimo e valor máximo) sob um botão expansível de filtros.
- [ ] Quando há filtros avançados ativos no mobile, o botão de filtros exibe o contador numérico correspondente e o painel oferece uma ação rápida para limpar todos os filtros de uma só vez.
- [ ] Com o painel de filtros aberto no mobile (`< 40rem`), os campos de data (início e fim) aparecem em duas colunas (`1fr 1fr`) e os campos de valor (mínimo e máximo) aparecem em duas colunas (`1fr 1fr`), sem estouro horizontal a partir de `22.5rem`.
- [ ] A partir de `40rem`, todos os filtros são exibidos diretamente em grade responsiva sem necessidade de expandir painel.
- [ ] O seletor de datas habilita abertura em portal centralizado (`withPortal`) quando a viewport for `< 40rem`, evitando cortes pelas bordas da tela ou de modais.
- [ ] O seletor múltiplo de **Categoria** renderiza seu menu em portal sobre o `document.body` com `z-index` acima de modais e drawers e ocupa largura fluida sem largura máxima rígida em pixels.
- [ ] Todos os estilos da barra de filtros, campo de busca, seletor de datas e seletor de **Categoria** seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas) e alvos de toque mínimos de `2.75rem`.
- [ ] Testes de integração verificam no mobile a expansão/recolhimento do painel de filtros, a contagem correta no badge de filtros ativos, a limpeza de filtros e o comportamento em portal do seletor de datas, além da exibição direta dos filtros em desktop.
