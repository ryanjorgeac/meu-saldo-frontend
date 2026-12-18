# 09: Telas de Autenticação e página de rota não encontrada responsivas

**What to build:** Adaptar as telas de autenticação (login, cadastro e recuperação de senha) e a página de rota não encontrada para arquitetura *mobile-first* com unidades normalizadas: no mobile (`< 40rem`), compactar o banner ilustrativo superior das telas de autenticação para manter o formulário principal visível já na primeira dobra e corrigir alertas de erro/sucesso para ocuparem `100%` da largura sem estouro horizontal; na página de rota não encontrada, garantir tipografia, espaçamentos e ação de retorno proporcionais em `rem` e `dvh` em qualquer dispositivo.

**Blocked by:** 01: Fundação CSS responsiva, container principal e hook de breakpoint

**Status:** ready-for-agent

- [ ] Em `< 40rem`, o banner ilustrativo superior das telas de login, cadastro e recuperação de senha é compacto (cerca de `8rem`–`9rem` de altura), mantendo o formulário principal visível logo na primeira dobra sem rolagem horizontal a partir de `22.5rem`.
- [ ] Mensagens de erro e sucesso nos formulários de autenticação ocupam `width: 100%` com quebra de linha adequada, eliminando estouro horizontal causado por larguras intrínsecas (`max-content`).
- [ ] Campos, botões de alternar visualização de senha e botões de envio nas telas de autenticação possuem área de toque confortável (mínimo de `2.75rem`) e evoluem *mobile-first* nos breakpoints `40rem`, `64rem` e `80rem`.
- [ ] A página de rota não encontrada utiliza tipografia, espaçamentos e altura de viewport normalizados em `rem` e `dvh`, com botão de retorno confortável ao toque (`>= 2.75rem`).
- [ ] Todos os estilos das telas de autenticação e da página de rota não encontrada seguem o ADR de arquitetura responsiva (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Os testes automatizados existentes de login e cadastro continuam passando integralmente, e a página de rota não encontrada possui verificação de renderização e ação de retorno.
