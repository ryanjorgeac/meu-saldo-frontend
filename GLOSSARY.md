# MeuSaldo

Aplicação de gestão financeira pessoal voltada ao planejamento de **Orçamento** por **Categoria** e ao acompanhamento de **Transação** e **Compromisso Fixo**.

## Language

### Orçamento e Categorias

**Categoria**:
Agrupamento financeiro que classifica cada **Transação** e define um **Orçamento** dedicado.
_Avoid_: Tag, grupo, rótulo

**Categoria Padrão**:
**Categoria** essencial mantida pelo sistema que não pode ser editada nem excluída pelo usuário.
_Avoid_: Categoria fixa, categoria do sistema

**Orçamento**:
Valor monetário mensal alocado a uma **Categoria** para acompanhar quanto já foi gasto e quanto resta disponível.
_Avoid_: Limite, meta, teto

**Reabastecimento**:
**Receita** registrada com o valor integral do **Orçamento** de uma **Categoria** para recompor seu saldo disponível.
_Avoid_: Recarga, reposição, reset de saldo

**Simulador de Orçamento**:
Ferramenta de planejamento que divide uma renda informada pelo usuário em valores percentuais ou fixos para criar múltiplas **Categoria**s de uma só vez.
_Avoid_: Calculadora, distribuidor

### Movimentações

**Transação**:
Registro financeiro pontual — classificado como **Receita** ou **Despesa** — associado a uma data, valor e opcionalmente a uma **Categoria**.
_Avoid_: Movimentação, lançamento avulso, registro

**Receita**:
**Transação** que representa entrada de dinheiro e aumenta o saldo disponível.
_Avoid_: Entrada, ganho, crédito

**Despesa**:
**Transação** que representa saída de dinheiro e consome o **Orçamento** da **Categoria** associada.
_Avoid_: Gasto, saída, débito

**Compromisso Fixo**:
Modelo recorrente de **Despesa** ou **Receita** com valor, frequência e **Categoria** predefinidos para facilitar registros periódicos.
_Avoid_: Conta fixa, recorrência, assinatura

**Lançamento**:
Ação de materializar um **Compromisso Fixo** em uma nova **Transação** efetiva.
_Avoid_: Execução, disparo, pagamento
