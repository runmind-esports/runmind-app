# Entrega — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/nfr-design/security-design.md` (security-design), "Nenhuma credencial de loja no app"; `performance-design.md` (performance-design), com a revisão `nfr-design/reviews/review-01.md` (R-01, R-02 e R-03); `logical-components.md` (logical-components); `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contrato 2); `team.md` (Testing Posture, Deployment) e `project.md` (Forbidden); `scripts/check_secrets.sh` e `Makefile` do `runmind-app-flutter`, conferidos em 27/dez/2026.

O app não tem CI. A U12 usa o caminho local da U1 e acrescenta duas regras ao `check_secrets.sh`.

## Etapas locais

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Pacotes fixados | primeira tarefa: versões exatas, limites e Billing Library conferidos e escritos no commit | sim |
| 2 | Geração de código | `make codegen` | sim |
| 3 | Verificação da unidade | `make check` | sim |
| 4 | Segredos no código | `make secrets`, com dois padrões novos: chaves do RevenueCat (`appl_`/`goog_` + 20 caracteres) e `purchases_flutter` no `pubspec.yaml`/`pubspec.lock` | sim |
| 5 | Compra de teste em `staging` | rodada em aparelho da U14: compra, restauração e código promocional com testadores de sandbox e de licença | sim, antes do envio |

- **Testes da fila:** com `fake_async` e relógio injetado. O teste de NFR4.7 conta **4 chamadas e 7 s de espera** (1 chamada + 3 repetições), que é a regra do desenho (R-01).
- **Lógica com teste antes:** `PurchaseQueue`, `RestoreFlow`, `PromoCodeController`, `RejectedPurchasesStore`; telas depois (`team.md`).

## Ordem com o backend

| Momento | O que precisa estar no ar | Por quê |
|---|---|---|
| Antes da rodada em `staging` | `/verify` da U4 no ambiente que o `env/staging.json` aponta | a compra de teste passa pelo servidor |
| Antes do degrau Internal | U4 em produção, com a data do último deploy anotada no checklist da U14 | NFR7.4: backend congelado na janela |
| Na janela de rollout | nenhum deploy de `runmid-api`, `cara-cracha`, `chat-agent` ou `backoffice` | `project.md`, Forbidden |

## Itens para o checklist da U14

- **Billing Library:** versão trazida pelo `in_app_purchase_android` e a exigida pelo Play no dia (R-03).
- **422 no Android depois de 7 dias (R-02):** na rodada em aparelho, observar se o Play volta a entregar uma compra recusada; se o teste não for possível, registrar que uma mensagem repetida depois de 7 dias é aceita.
- **Produtos:** os três IDs aprovados nas duas lojas, nos registros `prod` e `staging`.

## Volta atrás

- O app de loja não volta de versão: pausar o rollout, 426 e correção para frente.
- Uma falha só do `/verify` não exige 426: a compra fica aberta na loja e é validada quando o servidor voltar. Na janela de rollout o backend continua congelado (`project.md`); com o `/verify` quebrado, o caminho é pausar o rollout, e a correção da U4 só sobe depois da janela.

## Segredos no build

- Nenhum segredo novo no app. Chave de API da App Store e conta de serviço do Play ficam no Secret Manager do Google Cloud, com a U4.
