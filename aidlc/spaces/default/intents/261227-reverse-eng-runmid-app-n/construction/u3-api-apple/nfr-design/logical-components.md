# Componentes lógicos — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `reliability-requirements.md` (reliability-requirements); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec); `inception/contract-design/contract-summary.md` (contract-summary), contrato 1; os outros arquivos desta etapa. Código conferido no `runmid-api` em 27/dez/2026: o padrão `adapters`/`usecases`/`ports` de `internal/garmin` e `internal/strava`, `internal/shared/adapters/user_repository.go`.

A U3 roda dentro do serviço `runmid-api` que já existe, no Cloud Run. Não há serviço novo nem infraestrutura nova além de três métricas, três alertas e um painel no Cloud Monitoring.

| Componente | Onde | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|---|
| `AppleAuthHandler` | `internal/appleauth/adapters` [assumption: nome do pacote fechado no Code Generation] | limite de corpo, campos, linha de log, códigos HTTP | `AppleSignInUseCase` | pânico vira 500 pelo `gin.Recovery()`, com a linha de log `panic` | o pedido |
| `AppleSignInUseCase` | `internal/appleauth/usecases` | ordem das conferências, prazo de 6 s, corrida de BR2.4 | `AppleTokenVerifier`, `UserRepository`, `pkg/auth` | erro tipado para o handler | o pedido |
| `AppleTokenVerifier` | `internal/appleauth/adapters` | RS256, claims, `nonce` | `AppleKeyCache` | 401 | o pedido |
| `AppleKeyCache` | `internal/appleauth/adapters` | cache 24 h, `singleflight`, janelas de 60 s e 10 s, cliente de 5 s | `https://appleid.apple.com/auth/keys` | 503 só sem chave que sirva | login Apple de toda a instância |
| `UserRepository` (ampliado) | `internal/shared/adapters` | `FindByAppleUserID`, `LinkAppleUserID`, `CreateAppleUser`; passo de migração com `CONCURRENTLY` | Postgres (Neon) | 500; migração falha → revisão nova não recebe tráfego | todos os logins (repositório compartilhado) |
| Gerador de tokens | `pkg/auth` (existente) | mesmos tokens dos outros logins | `JWT_SECRET` | 500 | todos os logins |
| Métricas, alertas e painel | Cloud Logging / Cloud Monitoring | NFR8.2, NFR8.3 | linha `event=auth_apple` | sem alerta; o login segue | operação |

## Isolamento e alcance

- **Domínio de falha próprio:** a Apple fora do ar só afeta o login Apple. Os outros logins não dependem do `AppleKeyCache`.
- **Ponto compartilhado:** o `UserRepository` e a tabela `users` são dos quatro logins. Por isso a migração é só aditiva, com `CONCURRENTLY` e `lock_timeout` (performance-design.md), e as consultas novas não mudam as existentes.
- **Sem estado compartilhado entre instâncias:** cada instância tem o seu `AppleKeyCache`.
- **Sem chamada a outros serviços do RunMind:** nada de `cara-cracha` ou `chat-agent` no caminho.

## Configuração

| Chave | Tipo | Onde |
|---|---|---|
| `APPLE_BUNDLE_IDS` | lista, obrigatória | variável de ambiente do Cloud Run |
| `JWT_SECRET` | segredo, já existe | Secret Manager |
