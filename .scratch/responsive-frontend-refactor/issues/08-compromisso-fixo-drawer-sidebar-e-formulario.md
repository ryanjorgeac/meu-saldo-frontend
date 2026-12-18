# 08: Compromisso Fixo em drawer mobile/tablet, sidebar desktop e formulário de Compromisso Fixo

**What to build:** Dar acesso imediato aos **Compromisso Fixo**s em celulares e tablets sem empurrá-los para o rodapé da página de **Transação**: em viewports menores que `64rem`, exibir no topo da tela um botão dedicado de **Compromisso Fixo** com contador da quantidade cadastrada que abre um drawer/bottom sheet com a listagem completa e ações de criar novo, efetuar **Lançamento**, editar e excluir — retornando exatamente à posição anterior do histórico ao fechar. Em `>= 64rem`, preservar a sidebar fixa ao lado do histórico de **Transação**. Adaptar também o formulário de **Compromisso Fixo** ao padrão bottom sheet no mobile.

**Blocked by:** 03: Base responsiva de modais (bottom sheet para formulários), diálogos centralizados e toast; 06: Seletores portaled de data e Categoria e barra de filtros responsiva em Transação

**Status:** ready-for-agent

- [ ] Em `< 64rem`, o cabeçalho da página de **Transação** exibe um botão dedicado de **Compromisso Fixo** com a quantidade cadastrada, acessível logo no topo da tela sem precisar rolar até o fim do histórico.
- [ ] Tocar no botão de **Compromisso Fixo** em `< 64rem` abre um drawer/bottom sheet reutilizando a listagem completa de **Compromisso Fixo**s e todas as ações (criar novo, efetuar **Lançamento**, editar e excluir) com alvos de toque mínimos de `2.75rem`.
- [ ] Enquanto o drawer de **Compromisso Fixo** está aberto, a rolagem do fundo fica bloqueada; fechar o drawer pelo botão fechar, pela tecla `Escape` ou tocando no fundo escurecido retorna o usuário imediatamente à posição onde estava no histórico de **Transação**.
- [ ] Em `>= 64rem`, os **Compromisso Fixo**s continuam exibidos diretamente na sidebar lateral fixa ao lado do histórico de **Transação**.
- [ ] O formulário de criação e edição de **Compromisso Fixo** utiliza o padrão bottom sheet em `< 40rem` com cabeçalho e ações fixos, corpo rolável e seletor de datas em portal.
- [ ] Todos os estilos do drawer, da sidebar e do formulário de **Compromisso Fixo** seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Testes de integração validam a exibição do botão com contador e a abertura/fechamento do drawer em `< 64rem` (incluindo Escape/overlay e ações de criar, editar, excluir e efetuar **Lançamento**) e a exibição direta em sidebar em `>= 64rem`.
