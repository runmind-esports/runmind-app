# Módulo de Código Promocional — Plano (Front + Backend)

Status: planejamento — nenhuma implementação iniciada.
Backoffice (UI de admin): fora de escopo por ora. Endpoints de admin nascem prontos para suportar essa UI depois.

## Decisões fechadas

| Decisão | Escolha |
|---|---|
| Quem gera códigos | Admin cria códigos genéricos (ex: `AMIGO20`) — não é indicação por usuário |
| Recompensa | Desconto na assinatura (Pro/Premium), via Stripe Coupon + Promotion Code |
| Pontos de resgate | Onboarding (opcional, vira "pendente") **e** tela de Planos (aplica no checkout) |
| Limite por usuário | 1x por conta — mesmo código não pode ser resgatado 2x pela mesma conta |
| Duração do desconto | Configurável por código: primeira cobrança, N meses, ou para sempre (Stripe `coupon.duration`) |
| Conflito onboarding vs. checkout | Código inserido no checkout sempre sobrescreve o pendente do onboarding |

## Backend (`runmid-api`)

### Modelo de dados

**`promo_codes`**
- `id`
- `code` (único, case-insensitive)
- `description`
- `discount_type` (`percent` \| `fixed`)
- `discount_value`
- `stripe_coupon_id`
- `stripe_promotion_code_id`
- `duration` (`once` \| `repeating` \| `forever`) + `duration_in_months` (quando `repeating`)
- `max_redemptions` (nullable = ilimitado globalmente)
- `times_redeemed`
- `valid_from`, `valid_until` (nullable)
- `applicable_tiers` (`pro` \| `premium` \| `both`)
- `active`
- `created_by`, `created_at`

**`promo_code_redemptions`**
- `promo_code_id`, `user_id` (par único — garante 1x por usuário)
- `redeemed_at`
- `subscription_id` (nullable até o checkout completar)
- `status` (`pending` \| `applied` \| `expired`)

**`users` (ou tabela de perfil equivalente)**
- `pending_promo_code` (nullable) — código validado no onboarding, aguardando checkout

### Integração com Stripe

Ao criar um código (futuro backoffice), o backend cria:
1. Um **Stripe Coupon** (`percent_off`/`amount_off`, `duration` conforme configurado)
2. Um **Stripe Promotion Code** (o texto humano, ex: `AMIGO20`) apontando pro coupon acima

No checkout, passar `discounts: [{ promotion_code: stripe_promotion_code_id }]` na criação da Checkout Session — **não** usar `allow_promotion_codes: true` (campo nativo do Stripe), já que o produto quer campo próprio nos dois pontos de entrada.

### Endpoints novos

- `POST /api/v1/promo-codes/validate`
  Body: `{ code }` → `{ valid, discountType, discountValue, description, duration }` (ou erro: expirado/esgotado/já usado por esse usuário/tier não aplicável)
  Sem side-effect — usado tanto no onboarding quanto no Plans pra preview instantâneo.

- `POST /api/v1/subscription/checkout` (estende o existente)
  Aceita `promoCode` opcional. Se vier um `pending_promo_code` no perfil E o checkout não trouxer `promoCode` explícito, usa o pendente. Se checkout trouxer `promoCode`, ele sobrescreve o pendente (regra de conflito).

- `POST /api/v1/onboarding/promo-code` (ou endpoint equivalente já existente de update de perfil)
  Valida e grava `pending_promo_code` no perfil do usuário — sem resgatar de fato ainda (resgate só conta quando o checkout completa, via webhook do Stripe confirmando a assinatura).

- Admin (API pronta, sem UI ainda):
  - `POST /api/v1/admin/promo-codes` — cria código (+ coupon/promotion code no Stripe)
  - `GET /api/v1/admin/promo-codes` — lista + estatísticas de uso
  - `PATCH /api/v1/admin/promo-codes/:id` — desativar/editar limites
  Reaproveita o JWT admin que o `runmid-api` já expõe para o backoffice.

### Redemption tracking

Resgate (`status: applied`) só é confirmado quando o webhook do Stripe confirma a assinatura criada/paga — evita contar resgate de checkout abandonado.

## Frontend (`runmid-app`)

Novo módulo `src/features/promoCode/`:
- `services/promoCodeApi.ts` — `validate(code)`, `savePending(code)` (onboarding)
- `hooks/usePromoCode.ts` — estado de validação (debounce, loading, erro, preview de desconto)
- `components/PromoCodeInput.tsx` — componente único reusado nos dois pontos de entrada, mostra preview do desconto quando válido

### Pontos de integração

- **Onboarding**: step/campo opcional com `PromoCodeInput` → chama `savePending(code)` quando válido
- **`PlansSection.tsx`**: campo `PromoCodeInput` acima dos cards de plano → código validado entra em `checkout(planId, promoCode)` (estende a assinatura atual de `useSubscription().checkout`)

## Fora de escopo (por ora)

- UI de backoffice para criar/gerenciar códigos (admin usa a API diretamente ou Postman até lá)
- Indicação por usuário (cada conta com código próprio) — decisão foi começar só com código genérico de admin; modelo de dados acima não impede evoluir pra isso depois (bastaria adicionar `owner_user_id` nullable em `promo_codes`)
