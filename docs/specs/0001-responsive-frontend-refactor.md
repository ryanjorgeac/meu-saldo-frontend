# Especificação: Refatoração Responsiva do Frontend MeuSaldo

**Status:** `ready-for-agent`

## Problem Statement

Usuários do MeuSaldo que acessam a aplicação em celulares, tablets ou janelas de navegador em tamanhos intermediários enfrentam graves problemas de usabilidade e quebra de layout:

- O conteúdo principal fica esmagado em telas menores e intermediárias devido a espaçamentos horizontais fixos pensados apenas para monitores largos.
- Diálogos de confirmação e erro ficam estreitos demais para leitura e toque no celular, enquanto o **Simulador de Orçamento** estoura horizontalmente com sete controles comprimidos em uma única linha.
- A barra de navegação desalinha o indicador da aba ativa ao redimensionar a tela e consome espaço excessivo quando empilhada.
- Na tela de **Transação**, seis filtros abertos simultaneamente ocupam quase toda a altura útil no celular, a tabela de cinco colunas exige rolagem lateral desconfortável e os **Compromisso Fixo**s são empurrados para o rodapé da página, ficando ocultos atrás do histórico e da paginação.
- Na tela de **Categoria**, o acesso ao **Simulador de Orçamento** depende de efeito de mouse (hover) para exibir seu rótulo, e o resumo de **Orçamento** empurra os cartões de **Categoria** para fora da primeira dobra no celular.
- Botões de ação (editar, excluir, **Reabastecimento** e **Lançamento**) possuem áreas de toque reduzidas e seletores de data e **Categoria** podem ser cortados pelas bordas da tela ou de modais.

## Solution

Refatorar toda a camada responsiva do MeuSaldo adotando uma arquitetura CSS *mobile-first* unificada, com unidades normalizadas (`rem`, `dvw`/`dvh` e `%`) e quatro faixas de tela consistentes — de smartphones compactos (`22.5rem`) até monitores ultrawide (`120rem+`).

A experiência será adaptada aos padrões de uso por toque onde o layout de desktop degrada, mantendo intactas todas as regras de negócio, contratos de API e a identidade visual atual em telas grandes:

- Um cabeçalho compacto em duas linhas no mobile com indicador ativo sempre sincronizado ao redimensionamento da tela.
- Cartões de resumo de **Orçamento** reorganizados no mobile para destacar o saldo **Restante** no topo e revelar as **Categoria**s logo na primeira dobra, além de acesso legível ao **Simulador de Orçamento** sem depender de hover.
- Na página de **Transação**, busca sempre visível combinada a um painel expansível de filtros avançados com contador de filtros ativos, lista em cartões com seletor de ordenação no mobile e acesso imediato aos **Compromisso Fixo**s no topo da tela via drawer/bottom sheet em telas menores.
- Modais de formulário e **Simulador de Orçamento** em formato bottom sheet com cabeçalho e rodapé fixos no mobile, linhas adaptadas em dois níveis e pickers contidos dentro da viewport; diálogos de confirmação e erro centralizados com largura fluida.
- Telas de autenticação, página de rota não encontrada e notificações toast adaptadas sem estouro horizontal e com alvos de toque confortáveis.

## User Stories

### Fundação Responsiva e Navegação

1. Como usuário em um smartphone compacto (`22.5rem`), quero que todas as telas se ajustem à largura da viewport sem rolagem horizontal acidental, para que eu consiga ler e operar a aplicação com conforto.
2. Como usuário em tablet retrato (`40rem`), laptop (`64rem`), desktop (`80rem`) ou monitor ultrawide (`120rem+`), quero que o conteúdo fique centralizado dentro de uma largura máxima coerente e alinhada ao cabeçalho, para que a leitura não fique nem comprimida nem esticada demais.
3. Como usuário que ajusta o tamanho de fonte padrão do navegador por acessibilidade, quero que tipografia, espaçamentos, tamanhos de componentes e pontos de quebra escalem proporcionalmente em `rem`, para que a interface respeite minha preferência visual.
4. Como usuário em navegador móvel com barra de endereço retrátil, quero que alturas de tela e overlays utilizem unidades dinâmicas de viewport (`dvh`/`dvw`), para que botões e rodapés não fiquem ocultos atrás das barras do sistema.
5. Como usuário em tela sensível ao toque, quero que botões interativos e ações de item tenham área de toque confortável (mínimo de `2.75rem`), para que eu consiga acioná-los sem toques acidentais.
6. Como usuário mobile, quero ver um cabeçalho compacto em duas linhas — logo, título e menu de perfil na primeira linha e a navegação segmentada entre **Categoria**s e **Transação** em largura total na segunda — para que eu navegue rapidamente sem perder área útil no rodapé.
7. Como usuário que redimensiona a janela do navegador ou rotaciona o dispositivo entre retrato e paisagem, quero que o indicador visual da aba ativa no cabeçalho acompanhe imediatamente a posição e largura do link ativo, para que a navegação nunca pareça quebrada.
8. Como usuário autenticado em qualquer tamanho de tela, quero abrir o menu de perfil e clicar em sair sem que o dropdown saia dos limites da tela, para que eu encerre minha sessão com facilidade.

### Página de Categorias e Resumo de Orçamento

9. Como usuário mobile na página de **Categoria**s, quero ver o cartão de saldo **Restante** em destaque na largura total no topo e os cartões **Total Orçado** e **Total Gasto** lado a lado logo abaixo, para que eu consulte meu saldo disponível imediatamente e já visualize minhas **Categoria**s na primeira dobra.
10. Como usuário em tablet retrato (`40rem` a `63.99rem`) na página de **Categoria**s, quero ver os cartões de resumo de **Orçamento** em grade equilibrada de duas colunas com o terceiro cartão ocupando a linha completa, para que os valores tenham boa leitura sem espaços vazios.
11. Como usuário em laptop ou desktop (`>= 64rem`), quero continuar vendo os três cartões de resumo de **Orçamento** lado a lado com a identidade visual atual, para que minha experiência em telas grandes permaneça familiar.
12. Como usuário em dispositivo touch ou telas menores que `64rem`, quero que o botão do **Simulador de Orçamento** exiba ícone e rótulo de forma permanente, para que eu identifique sua função sem precisar passar o mouse.
13. Como usuário em desktop com mouse, quero que o botão do **Simulador de Orçamento** mantenha a interação de expansão no hover, para que o cabeçalho continue enxuto em telas grandes.
14. Como usuário em qualquer largura de tela, quero que a grade de cartões de **Categoria** adapte o número de colunas de forma fluida (uma coluna no mobile, múltiplas colunas progressivamente em telas maiores), para que nenhum cartão fique cortado ou distorcido.
15. Como usuário mobile visualizando um cartão de **Categoria**, quero acionar editar, **Reabastecimento** e excluir com alvos de toque confortáveis, para que eu gerencie cada **Categoria** sem dificuldade.
16. Como usuário visualizando uma **Categoria Padrão**, quero continuar vendo claramente a indicação de proteção contra edição e exclusão em qualquer tamanho de tela, para que eu entenda por que essas ações estão bloqueadas.

### Simulador de Orçamento e Modal de Categoria

17. Como usuário mobile abrindo o **Simulador de Orçamento**, quero que ele seja exibido como um bottom sheet quase em tela cheia com cabeçalho e barra de ações fixos e corpo rolável, para que eu planeje meu **Orçamento** sem perder o botão de confirmar de vista.
18. Como usuário mobile adicionando **Categoria**s no **Simulador de Orçamento**, quero que cada linha seja organizada em dois níveis (cor, ícone, nome e remoção no primeiro nível; alternador de modo fixo/percentual, valor e resultado calculado no segundo), para que todos os controles caibam com folga na largura do celular.
19. Como usuário mobile selecionando cor ou ícone dentro do **Simulador de Orçamento**, quero que o menu flutuante respeite os limites horizontais e verticais da viewport, para que nenhuma opção fique cortada fora da tela.
20. Como usuário mobile criando ou editando uma **Categoria**, quero que o formulário abra em formato bottom sheet com seletor de ícones e cores responsivo e botões de ação acessíveis, para que eu conclua o cadastro confortavelmente em uma mão.

### Página de Transações: Filtros, Lista e Ordenação

21. Como usuário mobile na página de **Transação**, quero que o campo de busca esteja sempre visível no topo e os filtros avançados (**Categoria**, data inicial, data final, valor mínimo e valor máximo) fiquem agrupados sob um botão de filtros expansível, para que o histórico apareça imediatamente sem rolagem excessiva.
22. Como usuário mobile com filtros avançados aplicados, quero ver um indicador numérico no botão de filtros e uma ação rápida para limpar todos os filtros, para que eu saiba facilmente por que a lista está filtrada e possa redefini-la em um toque.
23. Como usuário mobile com o painel de filtros aberto, quero que os pares de data (início e fim) e os pares de valor (mínimo e máximo) apareçam em duas colunas lado a lado, para que o painel fique compacto e legível.
24. Como usuário em tablet ou desktop (`>= 40rem`) na página de **Transação**, quero ver todos os filtros diretamente disponíveis em uma grade responsiva, para que eu combine filtros rapidamente com o espaço extra de tela.
25. Como usuário mobile filtrando ou preenchendo datas em **Transação** ou **Compromisso Fixo**, quero que o calendário abra em um portal centralizado sobre a tela, para que nunca seja cortado pelas bordas do celular ou do modal.
26. Como usuário filtrando por múltiplas **Categoria**s em qualquer tamanho de tela, quero que o menu de seleção abra em portal sobre a página e que o campo ocupe a largura disponível de forma fluida, para que as opções nunca sejam cortadas por containers com overflow.
27. Como usuário mobile consultando o histórico de **Transação**, quero ver cada **Transação** em um cartão empilhado exibindo tipo (**Receita** ou **Despesa**), descrição, valor com sinal, chip de **Categoria**, data e ações de editar e excluir com área de toque confortável, para que eu leia todos os dados sem rolagem horizontal.
28. Como usuário mobile consultando o histórico de **Transação**, quero ter um seletor compacto de ordenação (campo e direção crescente/decrescente) acima da lista de cartões, para que eu mantenha a mesma capacidade de ordenação do cabeçalho da tabela do desktop.
29. Como usuário em tablet ou desktop (`>= 40rem`), quero ver o histórico de **Transação** em formato de tabela tradicional com cabeçalhos ordenáveis e proteção de rolagem horizontal em larguras intermediárias, para que eu compare muitas linhas de relance.
30. Como usuário em qualquer dispositivo, quero navegar entre páginas do histórico de **Transação** com botões de paginação bem espaçados e fáceis de tocar, para que eu percorra registros mais antigos sem erro.

### Compromissos Fixos

31. Como usuário em mobile ou tablet retrato (`< 64rem`) na página de **Transação**, quero ver um botão dedicado de **Compromisso Fixo** no topo da tela exibindo a quantidade cadastrada, para que eu acesse minhas despesas e receitas recorrentes sem rolar até o fim da página.
32. Como usuário em mobile ou tablet retrato (`< 64rem`), quero que tocar no botão de **Compromisso Fixo** abra um drawer/bottom sheet com a lista completa e ações de criar novo, efetuar **Lançamento**, editar e excluir, para que eu gerencie todos os compromissos no mesmo contexto da página de **Transação**.
33. Como usuário fechando o drawer de **Compromisso Fixo** (via botão fechar, tecla Escape ou toque no fundo escurecido), quero retornar imediatamente à posição onde estava no histórico de **Transação**, para que minha navegação não perca contexto.
34. Como usuário em laptop ou desktop (`>= 64rem`), quero continuar vendo os **Compromisso Fixo**s em uma sidebar fixa ao lado do histórico de **Transação**, para que eu acompanhe e lance compromissos recorrentes lado a lado com o histórico.

### Modais, Notificações, Autenticação e Página Não Encontrada

35. Como usuário mobile abrindo o formulário de **Transação** ou de **Compromisso Fixo**, quero vê-lo em formato bottom sheet com cabeçalho e ações fixos e corpo rolável, para que eu preencha todos os campos sem problemas quando o teclado virtual abrir.
36. Como usuário mobile abrindo um modal de confirmação (exclusão de **Categoria**, **Transação** ou **Compromisso Fixo**) ou um modal de erro, quero ver um diálogo centralizado que ocupe quase toda a largura da tela (até um teto legível) com botões grandes, para que eu leia a mensagem inteira e confirme ou cancele com segurança.
37. Como usuário mobile recebendo uma notificação de sucesso ou erro (toast), quero que a mensagem fique contida dentro das margens da tela e não cause estouro horizontal, para que eu leia o feedback completo em qualquer largura.
38. Como usuário mobile nas telas de login, cadastro ou recuperação de senha, quero que o banner ilustrativo superior seja compacto e que mensagens de erro respeitem a largura da tela, para que o formulário principal fique visível logo na primeira dobra sem quebras.
39. Como usuário acessando uma rota inexistente em qualquer dispositivo, quero ver a página de rota não encontrada com tipografia e espaçamentos proporcionais em `rem`, para que eu consiga retornar à aplicação facilmente.

## Implementation Decisions

### Arquitetura CSS, Tokens e Unidades
- Manter CSS puro por componente, estruturado em abordagem *mobile-first* conforme o ADR de arquitetura responsiva do projeto.
- Consolidar tokens globais na folha raiz: escala de espaçamento, raios de borda, tipografia, largura máxima de container, altura mínima de alvo de toque (`2.75rem`) e comentários/documentação da régua de breakpoints.
- Padronizar quatro faixas de tela em `rem`: base mobile (`< 40rem`, suportando fluentemente a partir de `22.5rem`), tablet retrato (`@media (min-width: 40rem)`), laptop/tablet paisagem (`@media (min-width: 64rem)`) e desktop (`@media (min-width: 80rem)` até telas ultrawide `120rem+`).
- Normalizar todas as unidades nos estilos refatorados: `rem` para tipografia, espaçamentos, tamanhos, raios, alvos de toque e media queries; `dvw`/`dvh` para dimensões ligadas à viewport; `%` para larguras fluidas e proporções; `1px` permitido exclusivamente em larguras de borda fina.
- Remover regras residuais e conflitantes do template inicial no stylesheet global (como `h1`, `button:focus` com scale que causa deslocamento visual, regras duplicadas de `main` e `prefers-color-scheme` que conflitam com o tema fixo da aplicação).
- Substituir o padding horizontal fixo do container autenticado principal por um container centralizado com `max-width` consistente e alinhado à largura máxima do cabeçalho, usando padding lateral fluido por faixa de tela.

### Detecção de Breakpoint em Comportamento Dinâmico
- Introduzir um hook leve de media query baseado em `window.matchMedia` para os poucos pontos que exigem mudança comportamental (não apenas visual): alternância entre tabela e cartões com seletor de ordenação (`< 40rem`), painel colapsável de filtros (`< 40rem`), modo portal do seletor de datas (`< 40rem`) e drawer versus sidebar de **Compromisso Fixo** (`< 64rem`).
- Garantir fallback seguro para ambientes sem `matchMedia` completo ou durante renderização inicial.

### Navegação e Layout
- Reestruturar o cabeçalho para operar em duas linhas no mobile (`< 40rem`) — linha superior com marca + menu de perfil, linha inferior com pílula segmentada ocupando `100%` — e retornar à linha única a partir de `40rem`.
- Atualizar o cálculo do indicador visual da aba ativa para escutar também redimensionamento do container via `ResizeObserver` (com limpeza adequada no unmount), evitando desalinhamentos ao redimensionar a janela ou rotacionar o dispositivo.
- Ajustar o dropdown de perfil para manter posicionamento seguro dentro da viewport e área de toque mínima de `2.75rem`.

### Módulo de Categorias e Resumo de Orçamento
- Reordenar visualmente o resumo de **Orçamento** em `< 40rem` via CSS Grid para destacar o cartão **Restante** em largura total na primeira linha, seguido por **Total Orçado** e **Total Gasto** lado a lado (`1fr 1fr`) na segunda linha; manter grade `2 + 1` em `40rem–63.99rem` e 3 colunas iguais a partir de `64rem`.
- Alterar o botão do **Simulador de Orçamento** para exibir ícone e rótulo permanentemente por padrão (mobile/touch e `< 64rem`), restringindo o colapso/expansão por hover exclusivamente a `@media (min-width: 64rem) and (hover: hover) and (pointer: fine)`.
- Tornar a grade de cartões de **Categoria** totalmente fluida sem larguras mínimas rígidas que causem overflow em `22.5rem`, elevando os botões de ação (editar, **Reabastecimento**, excluir) para alvos de toque confortáveis.

### Módulo de Transações e Compromissos Fixos
- Na barra de filtros de **Transação**: em `< 40rem`, exibir busca + botão de filtros com badge numérico de filtros ativos e botão para limpar filtros dentro do painel expansível (com datas em grade `1fr 1fr` e valores mínimo/máximo em grade `1fr 1fr`); em `>= 40rem`, exibir todos os filtros diretamente em grade responsiva.
- Na lista de **Transação**: em `< 40rem`, renderizar cartões empilhados acompanhados de um seletor compacto de ordenação (campo + alternador asc/desc) conectado ao mesmo estado de ordenação da página; em `>= 40rem`, renderizar a tabela ordenável existente com container de rolagem horizontal de segurança.
- Em **Compromisso Fixo**: em `< 64rem`, expor um botão no cabeçalho da página de **Transação** com contador de itens que controla a abertura de um drawer/bottom sheet reutilizando o componente de listagem e ações (**Lançamento**, criar, editar, excluir), com fechamento por overlay, botão fechar e tecla Escape e bloqueio de rolagem do fundo; em `>= 64rem`, manter a sidebar lateral fixa.
- Atualizar o seletor de datas para habilitar `withPortal` quando em `< 40rem`, e atualizar o seletor múltiplo de **Categoria** para usar `menuPortalTarget={document.body}` (com `z-index` acima de modais e drawers) e largura fluida sem `max-width` fixo em pixels.

### Modais, Simulador de Orçamento, Autenticação, NotFound e Toast
- Unificar a base de modais de formulário (Categoria, Transação, Compromisso Fixo) para renderizar como bottom sheet (`width: 100dvw`, `max-height: 92dvh`, cantos superiores arredondados, cabeçalho e ações fixos com corpo rolável) em `< 40rem`, e modal centralizado com largura limitada em `rem` a partir de `40rem`.
- Refatorar o **Simulador de Orçamento** seguindo o mesmo padrão de bottom sheet em `< 40rem`, reorganizando cada linha de **Categoria** em mini-card de dois níveis em telas estreitas e calculando a posição dos pickers portaled de cor e ícone com clamping dentro dos limites da viewport (`window.innerWidth` e `window.innerHeight`).
- Corrigir modais de confirmação e erro para diálogos centralizados com `width: min(92dvw, 28rem)` (eliminando `width: 20%`), tipografia e botões normalizados em `rem`.
- Ajustar o layout de autenticação para compactar o banner superior para cerca de `8rem`–`9rem` em `< 40rem` e corrigir alertas de erro/sucesso para `width: 100%` com quebra de linha adequada.
- Normalizar estilos da página de rota não encontrada e do componente de toast (posicionamento responsivo respeitando margens laterais em mobile).

## Testing Decisions

### O que caracteriza um bom teste nesta refatoração
- Testar exclusivamente **comportamento observável pelo usuário** (o que é renderizado, interações de clique/teclado, estados de filtro/ordenação/drawer/modal e payloads enviados aos serviços), evitando acoplamento a nomes de classes CSS ou estrutura interna de estilos.
- Utilizar um **único seam de alto nível** (testes de integração de página via Vitest + React Testing Library + jsdom), mockando apenas a fronteira da camada de serviços e controlando a faixa de viewport pela fronteira do navegador (`window.matchMedia` e `ResizeObserver`).

### Módulos a testar
- **Página de Transações (mobile `< 40rem`, tablet `< 64rem` e desktop `>= 64rem`)**:
  - Expansão e recolhimento do painel de filtros no mobile, contagem correta no badge de filtros ativos e limpeza dos filtros.
  - Renderização em cartões no mobile com seletor de ordenação alterando a ordem exibida e ações de editar/excluir funcionando; renderização em tabela ordenável no desktop.
  - Abertura e fechamento do drawer de **Compromisso Fixo** em `< 64rem` exibindo contador, permitindo criar, editar, excluir e efetuar **Lançamento**; exibição direta em sidebar em `>= 64rem`.
  - Preservação do contrato de criação/atualização de **Transação** e comportamento de portal no seletor de datas no mobile.
- **Página de Categorias e Simulador de Orçamento**:
  - Exibição dos três cartões de resumo (**Restante**, **Total Orçado**, **Total Gasto**), ações de editar, excluir e **Reabastecimento**, proteção de **Categoria Padrão** e fluxo completo de criação em lote pelo **Simulador de Orçamento** (incluindo pickers de cor/ícone).
- **Cabeçalho, Modais e Autenticação**:
  - Navegação entre **Categoria**s e **Transação** no cabeçalho, abertura/fechamento de modais de confirmação/erro/formulário e preservação dos fluxos existentes de login e cadastro.

### Prior Art no repositório
- A suíte já existente de testes de contrato e validação de páginas (usando `vitest`, `@testing-library/react`, `@testing-library/user-event` e mocks da camada de serviços) serve como referência direta de estilo, mocks e estrutura. Os testes existentes deverão continuar passando integralmente (atualizando apenas eventuais seletores que quebrem caso algum elemento mude de contrato acessível, priorizando queries por role/label).

## Out of Scope

- Redesign estético da versão desktop (cores, identidade visual, estilo dos cartões ou nova linguagem gráfica).
- Migração da camada de estilo para Tailwind CSS, CSS Modules, CSS-in-JS ou biblioteca externa de componentes UI.
- Alterações em regras de negócio, validações de domínio ou contratos da API backend.
- Criação de novas rotas globais na aplicação (como promover **Compromisso Fixo** para uma página/aba independente).
- Estilização ou roteamento do esboço não roteado de redefinição de senha (`ResetPassword`).
- Introdução de suíte automatizada de testes E2E em navegador real (como Playwright ou Cypress); a validação visual fina de layout e overflow em `360px`, `640px`, `1024px`, `1280px` e `1920px` será feita manualmente em navegador/DevTools.

## Further Notes

- **Vocabulário de domínio**: toda cópia visível, documentação e nomenclatura relacionada a conceitos do produto deve seguir estritamente o glossário em `GLOSSARY.md`.
- **Conformidade com ADR**: todas as alterações de estilo devem respeitar o ADR em `docs/adr/0001-responsive-css-architecture.md` (CSS puro *mobile-first*, 4 breakpoints em `rem`, normalização para `rem`/`dvw`/`dvh`/`%` e `1px` apenas em bordas finas).
- **Nota de migração nos testes existentes**: durante o levantamento do repositório, verificou-se que os testes de contrato existentes ainda utilizam seletores legados em um dos cenários de edição de **Transação**; vale conferir o estado atual da suíte (`npm test`) antes de iniciar a implementação para separar falhas pré-existentes de regressões da refatoração.
