# 02: Cabeçalho responsivo de duas linhas, indicador ativo sincronizado e menu de perfil

**What to build:** Adaptar o cabeçalho da aplicação para oferecer navegação confortável em duas linhas no mobile (`< 40rem`) — marca e menu de perfil na linha superior e pílula segmentada entre **Categoria**s e **Transação** em largura total na segunda linha — retornando à linha única alinhada à largura máxima do conteúdo principal a partir de `40rem`. Garantir que o indicador visual da aba ativa acompanhe imediatamente qualquer redimensionamento de janela ou rotação de dispositivo e que o menu de perfil permaneça sempre dentro dos limites da viewport com alvos de toque confortáveis.

**Blocked by:** 01: Fundação CSS responsiva, container principal e hook de breakpoint

**Status:** ready-for-agent

- [ ] Em viewports menores que `40rem`, o cabeçalho é exibido em duas linhas: logo, título e menu de perfil na linha superior, e navegação segmentada entre **Categoria**s e **Transação** ocupando `100%` da largura na linha inferior, sem gerar rolagem horizontal a partir de `22.5rem`.
- [ ] A partir de `40rem`, o cabeçalho retorna ao layout em linha única, centralizado e alinhado à largura máxima do container principal até telas ultrawide (`120rem+`).
- [ ] O indicador visual da aba ativa recalcula posição e largura automaticamente ao redimensionar o container ou rotacionar a tela usando `ResizeObserver`, com limpeza adequada ao desmontar o componente.
- [ ] O menu dropdown de perfil abre sempre contido dentro dos limites da viewport em qualquer largura de tela, permitindo encerrar a sessão facilmente com alvos de toque mínimos de `2.75rem`.
- [ ] Todos os estilos do cabeçalho e do menu de perfil seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Testes automatizados validam a navegação entre **Categoria**s e **Transação** e a interação com o menu de perfil, incluindo sincronização sob `ResizeObserver`.
