# 03: Base responsiva de modais (bottom sheet para formulários), diálogos centralizados e toast

**What to build:** Unificar a base de modais e feedback visual da aplicação para dispositivos móveis e desktop: modais de formulário passam a abrir como bottom sheet no mobile (`< 40rem`) com cabeçalho e rodapé fixos e corpo rolável (e como modal centralizado em `rem` a partir de `40rem`); diálogos de confirmação e de erro passam a ser exibidos centralizados com largura fluida legível em vez de estreitos demais no celular; e notificações toast respeitam as margens da tela sem causar estouro horizontal.

**Blocked by:** 01: Fundação CSS responsiva, container principal e hook de breakpoint

**Status:** ready-for-agent

- [ ] A casca base de modais de formulário renderiza como bottom sheet em `< 40rem` (`width: 100dvw`, `max-height: 92dvh`, cantos superiores arredondados, suporte a cabeçalho e ações fixos com corpo rolável) e como modal centralizado com largura máxima em `rem` a partir de `40rem`.
- [ ] Os diálogos de confirmação (exclusão de **Categoria**, **Transação** ou **Compromisso Fixo**) e os diálogos de erro renderizam centralizados com `width: min(92dvw, 28rem)`, eliminando larguras percentuais estreitas, com tipografia em `rem` e botões de ação com área de toque mínima de `2.75rem`.
- [ ] As notificações toast mantêm posicionamento responsivo respeitando as margens laterais da viewport em telas compactas (`22.5rem`) sem provocar rolagem horizontal e com botão de fechar confortável ao toque.
- [ ] Todos os estilos de modais base, diálogos de confirmação/erro e toast seguem abordagem *mobile-first* com unidades normalizadas (`rem`, `dvw`/`dvh`, `%`, e `1px` apenas em bordas finas).
- [ ] Testes automatizados validam abertura, leitura de conteúdo, confirmação/cancelamento e fechamento dos modais de confirmação, erro e formulário, bem como a exibição e fechamento de toast.
