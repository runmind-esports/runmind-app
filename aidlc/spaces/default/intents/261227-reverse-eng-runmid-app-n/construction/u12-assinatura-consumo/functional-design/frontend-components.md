# Componentes de tela — U12 u12-assinatura-consumo

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: W3, W4 e W5 sobre S6 a S14;
- `inception/refined-mockups/design-system-mapping.md`;
- contrato 6 de `inception/contract-design/contract-summary.md`: `ApiClient` e rotas `plans` e `consumption`, da U1.

## Hierarquia

```
PlansScreen                        (rota plans)
  PlanCard x3                      (produto da loja; "Seu plano" quando ativo)
  PromoCodeField                   (campo + Aplicar + motivo/erro + DiscountBanner)
    DiscountBanner                 (desconto + [ Resgatar na loja ])
  RestorePurchasesButton
  ManageSubscriptionButton         (quando o tier é pago)
  PurchaseResultModal (W4)         (sucesso, pendente, outra conta, falha)
  StatusBanner                     (erros de tier e de validação)

ConsumptionScreen                  (rota consumption)
  RunPointsBar                     ("62 de 100" + renovação)
  RunPointsWeekChart               (7 dias; erro próprio com Tentar de novo)
  ErrorState                       (quando o saldo falha)
```

## Componentes e responsabilidades

| Componente | Entradas | O que faz |
|---|---|---|
| `StoreGateway` | plugin de compras | busca produtos, inicia compra, restaura, conclui compra, expõe o fluxo de compras e abre o resgate de código (iOS) |
| `PurchaseQueue` | `StoreGateway`, `SubscriptionApi`, `Preferences` (U1) | escuta o fluxo de compras desde a abertura do app; manda cada compra a `/verify` com até 3 tentativas (1, 2 e 4 s) só em 503, tempo esgotado ou rede; conclui na loja depois de 200 `active`, `expired` ou `revoked` e, no iOS, depois de 422; guarda os tokens Android recusados e passa por eles em silêncio |
| `SubscriptionApi` | `ApiClient` | `verify(...)`, `tier()` e `validatePromo(code)` |
| `PlansController` | os três acima | estado da tela Planos: `loading`, `ready(products, tier)`, `unavailable`, mais `purchasing`, `restoring` e `validatingCode` (um por vez) |
| `RestoreFlow` | `StoreGateway`, `SubscriptionApi` | junta os resultados em `success`, `none`, `ownedByOtherAccount` ou `failed` |
| `ManageSubscriptionLauncher` | plataforma, tier | abre a tela de assinaturas da loja; com tier do Stripe, só mostra "Assinatura feita no site" |
| `PromoCodeController` | `SubscriptionApi` | valida; guarda o texto digitado; traduz `code` de erro em mensagem; abre o resgate da loja |
| `ConsumptionApi` | `ApiClient` | `status()` e `history(days: 7)` no `chat-agent`; converte em `RunPointsBalance` (current, max, resetAt) e pontos diários |
| `ConsumptionController` | `ConsumptionApi` | saldo e gráfico com estados separados |

## Mensagens (ARB PT/EN)

| Situação | Texto PT |
|---|---|
| Compra pendente | "Compra aguardando aprovação" |
| Validação recusada | "Não foi possível confirmar a compra" + motivo |
| Outra conta | "Esta assinatura pertence a outra conta do RunMind" |
| Restaurar sem nada | "Nenhuma assinatura ativa encontrada" |
| Restaurar falhou | "Não foi possível restaurar agora" |
| Planos indisponíveis | "Planos indisponíveis agora" |
| Código não encontrado, inativo, expirado, esgotado, de outro plano, já usado | um texto por `code` (ex.: "Código expirado", "Você já usou este código") |
| Código válido | "<desconto> — resgate na loja para aplicar" |
| Consumo | "RunPoints", "<atual> de <máximo>", "Renova em <data>" |

## Chaves de teste (`Key`)

`plans_card_<productId>`, `plans_restore`, `plans_manage`, `promo_field`, `promo_apply`, `promo_redeem`, `promo_reason`, `purchase_result_modal`, `consumption_bar`, `consumption_chart`, `consumption_retry`.

## Acessibilidade

- Cada `PlanCard` lê o título, o preço com o período e "Seu plano" quando ativo.
- A barra de RunPoints tem o valor em texto, além da cor.
- Os alvos têm no mínimo 48 dp. Com fonte em 200%, nada corta o preço nem os botões.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - `PurchaseQueue`: conclui só depois de 200; 3 tentativas só em 503 ou rede; não repete em 422; compra pendente não vai ao `/verify`;
  - `RestoreFlow`: os quatro resultados;
  - `PromoCodeController`: as mensagens por `code` e o texto mantido;
  - `ConsumptionController`: histórico falha e o saldo fica.
- **Telas, com teste depois:**
  - esqueleto sem preço fixo;
  - "Seu plano";
  - modal W4;
  - campo de código com o motivo;
  - Consumo "62 de 100", sem a palavra "mana".
