# Perguntas do Design Funcional — U4 u4-api-compras

Contexto: os contratos 2 e 3 (`contract-summary.md`) já fixam o `POST /api/v1/subscriptions/verify`, a leitura do tier e os dois webhooks das lojas. O `runmid-api` atual tem a tabela `subscriptions`, com uma linha por conta e por fonte (`user_id` + `source`), e os planos do Stripe `pro_monthly`, `pro_semestral` e `pro_yearly`, além dos `premium_*` antigos. Os requisitos falam em "os mesmos product IDs de hoje", mas nenhum ID das lojas aparece no código.

## Q1. [Produto] Quais product IDs das lojas o servidor aceita, e qual plano cada um dá

O servidor precisa saber qual tier e qual período cada produto da loja libera. Um produto desconhecido é recusado com 422 `PRODUCT_UNKNOWN` (contrato 2).

A. Os produtos das lojas usam os mesmos IDs dos planos do Stripe: `pro_monthly`, `pro_semestral` e `pro_yearly`, todos tier `pro`, com o período de cada um. A lista fica numa configuração do serviço, para mudar sem novo código (Recommended: um vocabulário só entre web e lojas)
B. Os produtos das lojas têm outros IDs (escreva quais e o plano de cada um)
X. Other (please specify)

[Answer]: A

## Q2. [Produto] Uma compra já ligada a outra conta do RunMind

Exemplo: o corredor assinou na conta A e depois entra na conta B, no mesmo iPhone ou com a mesma conta Google, e toca em "Restaurar compras". A transação da loja é a mesma.

A. A assinatura passa para a conta que restaurou (B), e a conta A volta para o plano grátis (Recommended: quem tem a assinatura na loja é quem paga; evita duas contas com um pagamento)
B. A restauração é recusada com 422 e a assinatura fica na conta A
X. Other (please specify)

[Answer]: B
