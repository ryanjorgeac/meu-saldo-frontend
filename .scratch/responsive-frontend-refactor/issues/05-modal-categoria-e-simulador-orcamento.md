# 05: Modal de Categoria e Simulador de Orçamento responsivos

**What to build:** Adaptar os fluxos de criação, edição e planejamento em lote de **Categoria**s para telas pequenas sem perda de usabilidade: no mobile (`< 40rem`), tanto o formulário de **Categoria** quanto o **Simulador de Orçamento** abrem como bottom sheet com cabeçalho e barra de ações fixos e corpo rolável. No **Simulador de Orçamento**, cada linha de **Categoria** passa a se organizar em dois níveis no celular para eliminar estouro horizontal, e os pickers flutuantes de cor e ícone calculam sua posição com contenção dentro dos limites da viewport para nunca ficarem cortados.

**Blocked by:** 03: Base responsiva de modais (bottom sheet para formulários), diálogos centralizados e toast

**Status:** ready-for-agent

- [ ] O modal de criação e edição de **Categoria** utiliza a base bottom sheet em `< 40rem` com cabeçalho e barra de ações fixos, corpo rolável, seletores de ícone e cor responsivos sem corte horizontal e botões/opções confortáveis ao toque (`>= 2.75rem`).
- [ ] O **Simulador de Orçamento** abre como bottom sheet quase em tela cheia em `< 40rem` (`100dvw`, até `92dvh`) com cabeçalho e rodapé de confirmação fixos e corpo rolável, mantendo o botão de confirmar sempre visível.
- [ ] Em telas estreitas (`< 40rem`), cada linha do **Simulador de Orçamento** é organizada em mini-card de dois níveis: primeiro nível com cor, ícone, nome da **Categoria** e botão de remover; segundo nível com alternador de modo fixo/percentual, campo de valor e resultado calculado, sem estouro horizontal a partir de `22.5rem`.
- [ ] Os menus flutuantes (portaled) de seleção de cor e ícone dentro do **Simulador de Orçamento** aplicam clamping contra `window.innerWidth` e `window.innerHeight`, garantindo que nenhuma opção seja cortada fora da viewport.
- [ ] Todos os estilos do modal de **Categoria** e do **Simulador de Orçamento** seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Testes de integração cobrem a criação/edição de **Categoria** e o fluxo completo de criação em lote pelo **Simulador de Orçamento**, incluindo a seleção de cor e ícone nos pickers flutuantes.
