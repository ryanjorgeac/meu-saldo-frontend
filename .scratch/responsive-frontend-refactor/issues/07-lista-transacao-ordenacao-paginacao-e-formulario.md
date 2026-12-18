# 07: Lista de Transação em cartões/tabela, ordenação mobile, paginação e formulário de Transação

**What to build:** Adaptar o histórico e o formulário de **Transação** para leitura e operação sem rolagem horizontal desconfortável no celular: em `< 40rem`, exibir cada **Transação** em um cartão empilhado com tipo (**Receita** ou **Despesa**), descrição, valor com sinal, chip de **Categoria**, data e ações confortáveis ao toque, acompanhado de um seletor compacto de ordenação (campo e direção crescente/decrescente) conectado ao mesmo estado da página; a partir de `40rem`, preservar a tabela ordenável com proteção de rolagem horizontal em larguras intermediárias. Ajustar a paginação para toque confortável em qualquer dispositivo e adaptar o formulário de criação/edição de **Transação** ao formato bottom sheet no mobile.

**Blocked by:** 03: Base responsiva de modais (bottom sheet para formulários), diálogos centralizados e toast; 06: Seletores portaled de data e Categoria e barra de filtros responsiva em Transação

**Status:** ready-for-agent

- [ ] Em `< 40rem`, o histórico de **Transação** renderiza cartões empilhados exibindo tipo (**Receita** ou **Despesa**), descrição, valor com sinal, chip de **Categoria**, data e ações de editar e excluir com área de toque mínima de `2.75rem`, sem rolagem horizontal a partir de `22.5rem`.
- [ ] Em `< 40rem`, um seletor compacto de ordenação acima da lista de cartões permite escolher o campo de ordenação e alternar a direção (crescente/decrescente), sincronizado ao mesmo estado de ordenação da página.
- [ ] A partir de `40rem`, o histórico de **Transação** mantém a tabela tradicional com cabeçalhos ordenáveis e container de segurança contra rolagem horizontal em larguras intermediárias.
- [ ] Os controles de paginação possuem espaçamento adequado e alvos de toque mínimos de `2.75rem` em qualquer faixa de tela.
- [ ] O formulário de criação e edição de **Transação** utiliza o padrão bottom sheet em `< 40rem` com cabeçalho e barra de ações fixos, corpo rolável e seletor de datas em portal, preservando integralmente o contrato de criação e atualização enviado ao serviço.
- [ ] Todos os estilos da lista/tabela, chips de **Categoria**, paginação e formulário de **Transação** seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Testes de integração validam no mobile a renderização em cartões, o seletor de ordenação alterando a ordem exibida e as ações de editar/excluir; no desktop, a tabela ordenável; e a preservação do contrato de criação/edição de **Transação**.
