# Especificação funcional — U12 u12-assinatura-consumo

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U12) e `unit-of-work-story-map.md`: a U12 entrega a **US9.1** (`inception/user-stories/stories.md`), AC9.1.1 a AC9.1.7, junto com a U4;
- `inception/requirements-analysis/requirements.md`: FR9.1 a FR9.7;
- `inception/contract-design/contract-summary.md`: contrato 2 (`/verify` e tier, regras do lado do app), contrato 9 (rota `plans`), contrato 6 (`ApiClient`, `ApiError`, rotas `plans` e `consumption`) e os endpoints `GET /api/v1/mana/status` e `/mana/history?days=7`;
- `inception/domain-design/components.md`: blocos Subscription e Consumption;
- `inception/refined-mockups/mockups.md`: W3, W4 e W5 sobre S6 a S14 do design "Runmind Android: fluxo de telas";
- `inception/domain-design/decisions.md`, ADR-008: sem restauração automática;
- resposta Q1 de `functional-design-questions.md`;
- o código atual do `runmid-api`: `internal/promocode`, rotas `/promo-codes/validate` e `/promo-codes/pending`.

A U12 é uma unidade de tela (`ui`). A validação, a posse e o tier são da U4 (servidor). A U12 fala com as lojas no aparelho e com o servidor pelo `ApiClient` da U1.

## Peças

- **Loja no aparelho:** o plugin oficial de compras do Flutter (StoreKit 2 no iOS, Play Billing no Android). Os produtos são `pro_monthly`, `pro_semestral` e `pro_yearly`, os mesmos IDs do Stripe (resposta Q1 da U4).
- **Tier:** `GET /api/v1/subscriptions/user/me/tier`. É a única fonte do plano do corredor (FR9.3). O app não guarda direito de acesso próprio.
- **Validação:** `POST /api/v1/subscriptions/verify` (contrato 2).
- **Código promocional:** `POST /api/v1/promo-codes/validate` com `{code, tier: "pro"}` → `{valid, code, description, discountType, discountValue, duration}`, ou erro com `code`. Na resposta Q1 da U12, o desconto real é resgatado na loja.
- **Consumo:** `GET /api/v1/mana/status` (`currentMana`, `maxMana`, `periodType`, `periodStart`, `nextResetAt`, `tier`) e `GET /api/v1/mana/history?days=7`, no `chat-agent`.

## Fluxo 1 — Abrir Planos (W3)

1. A rota `plans` é aberta pelo menu, pelo cartão C8 do chat (contrato 9) ou por Configurações.
2. Em paralelo, a tela pede os três produtos à loja e o tier ao servidor. Enquanto isso, os cartões mostram esqueleto, sem preço fixo.
3. **Preços.** Os cartões mostram título, preço e período vindos da loja, no formato da moeda local. Um produto que a loja não devolve não aparece.
4. **Plano ativo.** Com tier pago, o cartão do plano ativo fica marcado como "Seu plano" e o botão principal vira "Gerenciar assinatura".
5. **Falhas:**
   - loja sem produtos ou fora do ar: "Planos indisponíveis agora", com [ Tentar de novo ];
   - tier falhou: os cartões aparecem e a faixa de erro avisa que não foi possível confirmar o plano atual.

## Fluxo 2 — Comprar (AC9.1.1, AC9.1.2, AC9.1.4)

1. O corredor toca num plano, e o app abre a folha nativa da loja com o productId.
2. A loja devolve a compra no fluxo de compras do plugin:
   - **cancelada:** volta para W3, sem mensagem;
   - **pendente** (Ask to Buy, pagamento pendente no Play): mostra "Compra aguardando aprovação" e não conclui na loja;
   - **comprada:** segue para o passo 3.
3. O app envia `/verify` com `{platform, kind: purchase, productId, transactionId, purchaseToken?}`.
   - **200 `active`:** conclui a compra na loja (`completePurchase`), relê o tier e mostra o modal W4 de sucesso.
   - **200 `pending`:** não conclui na loja. Mostra "Compra aguardando aprovação"; a fila envia de novo quando a loja avisar a aprovação.
   - **200 `expired` ou `revoked`:** conclui na loja (não há nada a liberar, e assim a compra para de voltar). Mostra "Não foi possível confirmar a compra: assinatura vencida ou reembolsada" e relê o tier, que não muda.
   - **503, tempo esgotado ou sem rede:** repete até 3 vezes, com 1 s, 2 s e 4 s de espera (contrato 2). Esgotadas as tentativas, mostra o erro com [ Tentar de novo ]. A compra fica sem concluir na loja e volta na fila.
   - **422** (`INVALID_RECEIPT`, `PRODUCT_UNKNOWN`, `PURCHASE_OWNED_BY_OTHER_ACCOUNT`): não repete. Mostra o motivo uma vez, e o tier não muda (AC9.1.4).
     - **iOS:** encerra a transação na loja (`completePurchase`), para ela não voltar a cada abertura.
     - **Android:** a compra não é reconhecida, e o Google a reembolsa sozinho em 3 dias. O app guarda o `purchaseToken` numa lista local de recusadas, e a fila passa por ele em silêncio.
     - **Nos dois casos:** [ Tentar de novo ] continua disponível enquanto a mensagem está na tela e manda a mesma compra de novo.
4. **Fila de compras.** Toda compra que a loja ainda não deu como concluída volta no fluxo de compras na próxima abertura do app, ou ao abrir Planos, e é enviada de novo ao `/verify` (contrato 2). Ficam de fora as recusadas da lista local, que não mostram nada.

## Fluxo 3 — Restaurar compras (AC9.1.3)

1. O corredor toca em "Restaurar compras", na W3 ou em Configurações. Não há restauração automática no primeiro login (ADR-008).
2. O app pede a restauração à loja. Cada transação restaurada vai a `/verify` com `kind: restore`.
3. **Resultado.** Vale o primeiro da lista que se aplicar ao conjunto das respostas:
   1. **sucesso:** algum 200 com `active`. Mostra o modal W4 e relê o tier;
   2. **assinatura de outra conta:** algum 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`. Mostra "Esta assinatura pertence a outra conta do RunMind";
   3. **falha:** a loja falhou, ou alguma transação ficou sem resposta do servidor depois das tentativas. Mostra "Não foi possível restaurar agora" com [ Tentar de novo ] (R-06);
   4. **aguardando:** algum 200 com `pending`. Mostra "Compra aguardando aprovação";
   5. **nenhuma assinatura:** a loja não devolve nada, ou todas as respostas são `expired`, `revoked` ou outro 422. Mostra "Nenhuma assinatura ativa encontrada".

   Cada transação restaurada é concluída na loja ou marcada como recusada pela mesma regra do Fluxo 2, passo 3.
4. Um segundo toque com a restauração em andamento não faz nada.

## Fluxo 4 — Gerenciar assinatura (AC9.1.5)

"Gerenciar assinatura" abre a tela de assinaturas da loja:
- iOS: a tela de assinaturas do sistema;
- Android: `https://play.google.com/store/account/subscriptions?package=com.br.runmind.app`, no app da Play Store.

Não há checkout nem portal do Stripe no app (FR9.5). Ao voltar ao app, a tela relê o tier.

## Fluxo 5 — Código promocional (AC9.1.6, resposta Q1)

1. O corredor digita o código e toca em "Aplicar".
2. O app chama `/promo-codes/validate` com `{code, tier: "pro"}`.
3. **Código inválido:** a resposta é 400 ou 404 com `code` `PROMO_CODE_NOT_FOUND`, `_INACTIVE`, `_EXPIRED`, `_EXHAUSTED`, `_TIER_MISMATCH` ou `_ALREADY_REDEEMED`. O motivo aparece embaixo do campo, num texto próprio para cada código, e o texto digitado fica no campo.
4. **Código válido:**
   - o desconto aparece no cartão ("20% no primeiro mês", a partir de `discountType`, `discountValue` e `duration`), com o botão "Resgatar na loja";
   - no iOS, "Resgatar na loja" abre a folha nativa de resgate de códigos de oferta;
   - no Android, abre `https://play.google.com/redeem?code=<código>` no app da Play Store, com o código codificado para URL;
   - o resgate depende de um código de mesmo nome cadastrado na loja. O que a loja resgata volta como compra no Fluxo 2, passo 2.
5. **Qualquer outra resposta** (falha de rede, tempo esgotado, 5xx, ou um `code` que o app não conhece): "Não foi possível validar o código agora", com o texto mantido. Uma sessão encerrada (401) segue a regra da U1.

## Fluxo 6 — Consumo (W5, AC9.1.7)

1. A rota `consumption` abre e pede `/mana/status` e `/mana/history?days=7`.
2. **Saldo:** barra com `currentMana` de `maxMana`, também em texto ("62 de 100"), mais a data da próxima renovação (`nextResetAt`) no idioma do aparelho.
3. **Gráfico:** barras de 7 dias.
4. **Falhas:**
   - se só o histórico falhar, o saldo aparece e só o gráfico mostra erro com [ Tentar de novo ] (contrato, Q8);
   - se o saldo falhar, a tela mostra erro com [ Tentar de novo ] (W5, S13).
5. A palavra "mana" nunca aparece. Os rótulos dizem "RunPoints" (FR9.7).

## Máquinas de estados

### Compra (por transação, no aparelho)

```mermaid
stateDiagram-v2
  [*] --> NaLoja: tocar no plano
  NaLoja --> [*]: cancelada
  NaLoja --> Pendente: pendente na loja
  Pendente --> Validando: loja aprova (fila de compras)
  NaLoja --> Validando: comprada
  Validando --> Validando: 503 ou rede, ate 3 tentativas
  Validando --> Concluida: 200 active e completePurchase
  Validando --> Recusada: 422, ou 200 expired ou revoked
  Validando --> Pendente: 200 pending
  Validando --> NaoValidada: tentativas esgotadas
  NaoValidada --> Validando: Tentar de novo ou proxima abertura
```
<!-- Text fallback: a compra vai à loja; cancelada termina; pendente espera a loja aprovar; comprada vai à validação, que repete até 3 vezes em falha de rede; 200 conclui na loja; 422 é recusada sem repetir; sem resposta fica não validada e volta na próxima abertura ou em Tentar de novo. -->

Uma compra **Recusada** sai da fila:
- **iOS:** a transação é encerrada na loja;
- **Android:** o token entra na lista local de recusadas, e o Google reembolsa a compra não reconhecida.

Ela não volta a mostrar erro nas próximas aberturas.

### Tela Planos

`Carregando` → `Pronta`, com o tier e os produtos, ou `Indisponível`, com Tentar de novo. Sobre `Pronta`, valem os indicadores `comprando`, `restaurando` e `validandoCódigo`, um de cada vez. Os botões de compra e de restaurar ficam desativados enquanto um deles está ativo.

## Casos de borda

| Caso | Comportamento |
|---|---|
| Loja não devolve um dos três produtos | o cartão some; os outros ficam |
| Compra feita sem rede no fim | fica na fila e é validada na próxima abertura |
| Tier pago pelo Stripe da web | o `/user/me/tier` já devolve `customerId` (do Stripe, vazio nas linhas das lojas, `TierFromSubscription` no `runmid-api`). Com tier pago e `customerId` preenchido, "Seu plano" aparece e "Gerenciar assinatura" diz "Assinatura feita no site"; nada abre |
| Restauração automática no primeiro login (texto atual da AC9.1.3) | não existe: o ADR-008 a removeu (não há assinantes do app Capacitor). Só a restauração pelo botão (Fluxo 3) |
| Assinatura de outra conta (422) | mensagem própria; o tier não muda |
| Corredor sai da tela durante a validação | a validação continua; o resultado aparece numa faixa ao voltar |
| Código válido mas sem oferta igual na loja | a folha da loja diz que o código é inválido; o app não muda nada |
| Consumo com `maxMana` 0 | barra vazia e texto "0 de 0" |
| App em inglês | textos do ARB EN; preços no formato da loja |
| Fonte em 200% | cartões crescem na altura; preço e botão continuam visíveis |

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC9.1.1 | Fluxos 1 e 2 |
| AC9.1.2 | Fluxo 2, passo 3 (tier relido de `/user/me/tier`) |
| AC9.1.3 | Fluxo 3 (a parte "restaura sozinho" saiu pelo ADR-008) |
| AC9.1.4 | Fluxo 2, passo 3 (422 e tentativas esgotadas) |
| AC9.1.5 | Fluxo 4 |
| AC9.1.6 | Fluxo 5 |
| AC9.1.7 | Fluxo 6 |
