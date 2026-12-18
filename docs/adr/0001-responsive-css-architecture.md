# Arquitetura de CSS Responsivo Mobile-First com Unidades Normalizadas

O `meu-saldo-frontend` usa CSS puro por componente com breakpoints inconsistentes, dimensões fixas em pixels e regras que quebram em telas menores. Decidimos manter CSS puro — migrando para uma arquitetura *mobile-first* com tokens centralizados, 4 breakpoints unificados em `rem` (`< 40rem`, `40rem`, `64rem`, `80rem`) e normalização de unidades (`rem` para medidas e tipografia, `dvw`/`dvh` para viewport e `%` para proporções fluidas, reservando `1px` estritamente para bordas finas). Essa escolha evita o risco de reescrever toda a camada de estilo em outra biblioteca, respeita o zoom de fonte do usuário e elimina quebras ligadas à barra de endereço móvel.

## Considered Options

- **Migrar para Tailwind CSS ou biblioteca de componentes UI**: rejeitado por exigir reescrita completa dos ~25 arquivos de estilo e adicionar custo de migração desproporcional ao objetivo da refatoração.
- **Manter `px` com media queries `max-width` pontuais**: rejeitado porque ignora preferências de tamanho de fonte do usuário, incentiva remendos isolados por tela e perpetua inconsistências entre componentes.

## Consequences

- Todas as novas regras e ajustes de estilo devem partir do layout mobile base (`< 40rem`) e evoluir com `@media (min-width: 40rem)`, `64rem` e `80rem`.
- `px` fica proibido em medidas de layout, espaçamento e tipografia, sendo permitido apenas em bordas finas (`1px`) para nitidez de renderização.
- Interações que dependem de hover (como expansão de rótulos) devem ficar restritas a `@media (hover: hover) and (pointer: fine)`, garantindo usabilidade e alvos de toque mínimos de `2.75rem` em dispositivos móveis.
