# 01: Fundação CSS responsiva, container principal e hook de breakpoint

**What to build:** Estabelecer a fundação *mobile-first* da aplicação para que qualquer tela autenticada se ajuste fluidamente de smartphones compactos (`22.5rem`) até monitores ultrawide (`120rem+`) sem rolagem horizontal acidental, respeitando preferências de zoom de fonte do navegador (`rem`), barras retráteis de navegadores móveis (`dvh`/`dvw`) e alvos de toque confortáveis (`2.75rem`). Consolidar os tokens globais de layout, remover estilos residuais conflitantes da folha raiz, substituir o espaçamento horizontal fixo do container principal por um container centralizado com largura máxima coerente e disponibilizar um hook leve baseado em `window.matchMedia` para alternâncias comportamentais por faixa de tela, além de validar o estado base da suíte de testes automatizados.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] A folha global define tokens centralizados para escala de espaçamento, raios de borda, tipografia, largura máxima de container, altura mínima de alvo de toque (`2.75rem`) e documentação da régua de 4 breakpoints em `rem` (`< 40rem`, `40rem`, `64rem`, `80rem`).
- [ ] Regras residuais conflitantes da folha global (como `h1` genérico, `button:focus` com `scale` que desloca elementos, regras duplicadas de `main` e bloco `prefers-color-scheme` em conflito com o tema fixo) são removidas.
- [ ] Alturas de raiz e layout principal utilizam unidades dinâmicas de viewport (`dvh`/`dvw`) e normalização de unidades conforme o ADR (`rem`, `dvw`/`dvh`, `%`, reservando `1px` exclusivamente para bordas finas).
- [ ] O container principal autenticado utiliza largura máxima coerente e padding lateral fluido por faixa de tela, eliminando o esmagamento horizontal em celulares e tablets e evitando estiramento excessivo em monitores ultrawide (`120rem+`).
- [ ] Um hook leve de media query baseado em `window.matchMedia` está disponível para detectar mudanças de faixa de tela de forma reativa, com fallback seguro para ambientes sem `matchMedia` completo ou durante a renderização inicial.
- [ ] A suíte de testes automatizados existente é verificada e o novo hook de media query possui cobertura automatizada para correspondência inicial, troca de viewport e fallback seguro.
