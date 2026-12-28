# Perguntas do Design Funcional — U12 u12-assinatura-consumo

Contexto:
- **Pedido da história:** a AC9.1.6 (Should) pede que o corredor aplique um código promocional na tela de planos e veja o desconto.
- **O que existe no `runmid-api`:** `POST /api/v1/promo-codes/validate` e `POST /api/v1/promo-codes/pending`. Os descontos são cupons do Stripe, usados no checkout da web.
- **O problema:** no app, a compra é feita pela App Store e pelo Google Play (FR9.1). O preço é o da loja, e as regras das lojas não deixam o app cobrar por fora nem mudar o preço que a loja cobra.

## Q1. [Produto] O que o código promocional faz no app

A. O app valida o código (`/validate`) e mostra o desconto. Se o código vale, abre a folha nativa de resgate de oferta da loja (Offer Codes da Apple, códigos promocionais do Play). O desconto real vem de códigos cadastrados nas lojas com o mesmo nome. Se a loja não conhecer o código, o corredor vê o motivo e o texto fica no campo (Recommended: o desconto acontece na compra da loja, dentro das regras das duas lojas)
B. O app valida o código e o guarda como pendente na conta (`/pending`). O desconto só vale numa assinatura feita pelo Stripe na web, e o app não abre nem cita a web (para não violar as regras das lojas)
C. O código promocional sai do app na v1 e fica só na web (a AC9.1.6 é Should)
X. Other (please specify)

[Answer]: A
