# Resumo do código — U3 u3-api-apple

Repositório: `/Users/douglas.mesquita/Documents/runmid/runmid-api`, branch `main`. As mudanças estão só na árvore de trabalho: **sem commit, sem push e sem deploy**. Commit, push e deploy são decisão do mantenedor, antes da janela de rollout das lojas (`project.md`, Forbidden).

## Pré-condições (Passo 1)

- **`DATABASE_URL` e o endpoint `-pooler` do Neon:** o `.env` local aponta para um host `neon.tech` **sem** `-pooler` (conferido por contagem, sem imprimir o valor). O valor de produção fica no Secret Manager e não foi lido.
- **Decisão:** o passo de migração usa `DATABASE_URL_DIRECT` quando ele existe e, sem ele, o `DATABASE_URL`. Se o segredo de produção usar `-pooler`, é preciso criar o segredo `DATABASE_URL_DIRECT` (endpoint direto) antes do deploy. Até lá, nada muda.

## O que foi construído

Os caminhos abaixo já são os da organização em camadas descrita em "Reorganização em clean architecture".

- **`POST /api/v1/auth/apple`** (`internal/appleauth/`), uma rota pública com limite de 16 KB no corpo e de 8 KB por campo:
  - `KeyCache` (`adapters/jwks.go`): JWKS da Apple em memória por 24 h, leitor próprio de `n`/`e` para `rsa.PublicKey`, `singleflight.DoChan` e busca com prazo de 5 s num contexto próprio. Um `kid` desconhecido tem janela de 60 s e uma falha de busca tem janela de 10 s. Com a Apple fora do ar, a chave vencida continua servindo; uma resposta quebrada nunca apaga as chaves que estão em memória.
  - `Verifier` (`adapters/verifier.go`): `WithValidMethods(RS256)` (`none` e HS* são recusados antes de buscar chave), `iss`, `aud` em `APPLE_BUNDLE_IDS`, `exp` obrigatório com 60 s de tolerância, `sub` com até 255 caracteres e `nonce` igual ao SHA-256 em hexadecimal, comparado com `subtle.ConstantTimeCompare`. `email_verified` e `is_private_email` são aceitos como booleano ou como texto.
  - `AccountResolver` (`usecases/resolve_account.go`, com as regras de junção e de nome em `domain/identity.go`): procura pelo `sub`; senão, junta pelo e-mail verificado e não privado (fora de `@privaterelay.appleid.com`, numa conta sem outro `apple_user_id`); senão, cria a conta `apple_<8>`, com sufixo `_2`, `_3`… quando o nome já existe. Um conflito no índice único relê a conta pelo `sub` (BR2.4).
  - `Handler` (`adapters/handler.go` e `adapters/dto.go`) sobre o caso de uso `SignIn` (`usecases/sign_in.go`): respostas 400 `INVALID_INPUT`, 401 `INVALID_APPLE_TOKEN`, 413, 503 `APPLE_UNAVAILABLE` (também sem `APPLE_BUNDLE_IDS`) e 500. O pedido tem prazo de 6 s e o banco, de 5 s. Os tokens saem de `GenerateLoginToken` (24 h) e `GenerateRefreshToken` (7 dias), os mesmos geradores dos outros logins.
  - Log: uma linha `event=auth_apple` por pedido, escrita num `defer`, com `status`, `result` (`ok_existing`/`ok_linked`/`ok_created`/código), `reason`, `keys_fetch`, `duration_ms`, `sub_hash` (8 hex), `user_id` e `error_kind`. Mensagens de biblioteca nunca vão para o log.
- **Revogação na exclusão** (Change Request):
  - `internal/appleauth/adapters/revoker.go` (chamado pelo caso de uso `usecases/revoke_grant.go`): gera o `client_secret` ES256 (`kid`, `iss` = Team ID, `sub` = bundle ID, 5 min) a partir do `.p8`. Depois troca o código em `auth/token`, tentando cada bundle ID de `APPLE_BUNDLE_IDS` em ordem, e revoga o refresh token em `auth/revoke`.
  - `DELETE /users/me` passa a ler o corpo opcional `{appleAuthorizationCode}` (`DeleteAccountRequest`). Corpo vazio mantém o comportamento de hoje; corpo malformado responde 400 sem apagar nada. A checagem `REAUTH_REQUIRED` vem antes e não mudou.
  - `DeleteAccountUseCase.ExecuteWithAppleCode`: revoga antes de apagar, só quando há código, revogador configurado e `apple_user_id` na conta. Uma falha grava `event=apple_revoke_failed` (sem o código) e a conta é apagada do mesmo jeito.
- **Banco** (`internal/shared/adapters/user_repository.go`):
  - `MigrateAppleSignIn` roda numa conexão fixa: `pg_try_advisory_lock(1002)`, depois `ALTER TABLE users ADD COLUMN IF NOT EXISTS apple_user_id TEXT NULL` numa transação com `SET LOCAL lock_timeout = '1s'` (3 tentativas, 2 s entre elas), depois os índices `users_apple_user_id_uq` (único, parcial), `users_lower_email_idx` e `users_lower_google_email_idx`, todos com `CONCURRENTLY`; um índice inválido é refeito. A instância que não pega a trava espera até 60 s a coluna existir.
  - Métodos novos: `FindByAppleUserID`, `FindByEmailCI`, `SetAppleUserID` (só grava quando `apple_user_id IS NULL`) e `UsernameExists`. `Create` passou a gravar `apple_user_id` e mapeia o 23505 desse índice para `domain.ErrAppleUserIDTaken`.
- **Configuração:** `APPLE_BUNDLE_IDS`, `APPLE_SIGNIN_KEY_P8`, `APPLE_SIGNIN_KEY_ID`, `APPLE_TEAM_ID` e `DATABASE_URL_DIRECT` em `pkg/config`, só por nome. O `Makefile` ganhou os três segredos em `deploy-with-secrets`, `APPLE_BUNDLE_IDS` no `--set-env-vars` (delimitador `^;^`) e o alvo `apple-config`. `.env.example` e `README.md` foram atualizados.
- **Teste de carga:** `scripts/load_apple_auth.sh`, que roda `internal/appleauth/adapters/load_test.go` (tag `load`, fora do `go test ./...`).

## Testes e resultados (27/dez/2026)

| Comando | Resultado |
|---|---|
| `go test ./internal/user/... ./internal/shared/... -count=1` (linha de base, antes das mudanças) | todos `ok` |
| `go test ./internal/appleauth/... ./internal/user/... -count=1 -race` | `ok` (appleauth: 80 execuções `=== RUN`, contando subtestes) |
| `TEST_DATABASE_URL=postgres://localhost:5432/postgres?sslmode=disable go test ./internal/shared/adapters/... -run 'Apple\|LowerEmail' -count=1 -v` | 3/3 PASS, num schema descartável apagado no fim; a segunda migração (sem efeito) levou 1,5 ms |
| `go test -race ./... -count=1` e `go vet ./...` | 32 pacotes `ok`, nenhum FAIL |
| Cobertura `go test ./internal/appleauth/... -coverprofile` | **87,9%** das instruções (meta ≥ 80%) |
| `LOAD_SECONDS=10 bash scripts/load_apple_auth.sh` (em memória) | 200/200 com 200, p50 1,0 ms, p95 1,3 ms, 1 busca de chaves |
| O mesmo com `TEST_DATABASE_URL` (Postgres local) | 200/200 com 200, p50 3,6 ms, p95 4,6 ms |

- **RED registrado** antes de cada GREEN (Passos 5, 6, 8, 11, 13 e configuração): a compilação falhou porque os símbolos ainda não existiam (`undefined: Verifier`, `KeyCache`, `NewAccountResolver`, `Handler`, `Revoker`, `WithAppleRevoker`, `AppleBundleIDList`).
- **Não executado:** o ensaio da migração numa branch do Neon com o tempo do `ALTER` (infra). Ele precisa de acesso ao Neon, que ficou fora desta etapa; fica para o mantenedor antes do deploy. Os testes de integração rodam sem banco no CI (`t.Skip` sem `TEST_DATABASE_URL`).

## Decisões e desvios

- **Interface compartilhada intacta:** `sharedPorts.UserRepository` não mudou. O resolvedor usa uma porta própria (`appleauth/ports.AccountRepository`), para não quebrar os 9 dublês de teste dos outros módulos.
- **`UsernameExists`:** é um método de repositório a mais, não um elemento de modelo de dados. Ele existe porque o plano põe o sufixo numérico no teste do resolvedor com repositório falso. Isso custa uma consulta a mais só na criação de conta; o `performance-design` previa o sufixo calculado dentro do `INSERT`. Na carga local, o p95 ficou bem abaixo de 300 ms.
- **`FindByEmailCI`** reaproveita a consulta de `FindByEmail` (e-mail ou e-mail Google, sem diferença de maiúsculas), como diz o `performance-design`.
- **Nomes e tipo do plano:** `TEXT NULL` e os nomes `users_*_uq`/`*_idx` seguem o plano aprovado, não o `VARCHAR(255)`/`idx_users_*` do `performance-design`. O limite de 255 caracteres do `sub` é conferido no código.
- **`AppleUserID` fora do JSON** (`json:"-"`) de `domain.User`, por ser um identificador pessoal estável.
- **Sem `APPLE_BUNDLE_IDS`, o serviço sobe** e a rota responde 503 com log `config_missing`, como diz o Passo 15. A especificação de infraestrutura falava em não subir; o plano aprovado prevaleceu.
- **413** usa o `code` `INVALID_INPUT` no corpo (o contrato só enumera três códigos); no log, o `result` é `PAYLOAD_TOO_LARGE`.
- **Revogação com vários bundle IDs:** o código de autorização pertence a um dos dois bundle IDs, que o servidor não sabe qual é. O revogador tenta cada um em ordem e passa ao seguinte em `invalid_client`, `unauthorized_client` ou `invalid_grant`.
- **Testes de integração usam `TEST_DATABASE_URL`**, nunca `DATABASE_URL`, para não tocar no Neon de produção por engano. O `unit-test-instructions.md` falava em `DATABASE_URL`.
- **Fora deste plano:** as métricas, alertas e o painel do Cloud Monitoring (NFR8.2, NFR8.3, `ops/monitoring/u3/` da infra) não estão nos passos aprovados e não foram gerados.
- **`scripts/load_apple_auth.sh`** foi criado sem bit de execução; roda com `bash scripts/load_apple_auth.sh`.

## Reorganização em clean architecture (pedido do mantenedor, 27/dez/2026)

A u3 saiu como um pacote plano em `internal/appleauth/`. A pedido do mantenedor, ela foi reorganizada no padrão dos outros módulos do `runmid-api` (`internal/user/`, `internal/storepurchase/`): `domain`, `ports`, `usecases` e `adapters`. O comportamento não mudou: mesmas rotas, mesmos códigos de resposta, mesma linha de log, mesmos textos de erro. Só o código mudou de lugar, com os nomes de pacote, os imports e a montagem em `cmd/api/main.go` ajustados.

Estrutura final de `internal/appleauth/`:

| Camada | Arquivo | Conteúdo |
|---|---|---|
| `domain` | `domain/identity.go` | `Claims`, `Outcome`, `KeyFetch`, `AppleIssuer`, regras `CanLinkByEmail` (BR2.2) e `BaseUsername` (BR2.3) |
| `domain` | `domain/errors.go` | `ErrInvalidToken`/`TokenError`/`ReasonOf`, `ErrUnknownKID`, `ErrKeysUnavailable`, `ErrRevokerNotConfigured`, `ErrEmptyAuthorizationCode`, `SignInError` com a etapa que falhou |
| `domain` | `domain/identity_test.go` | `TestAppleBaseUsername` (movido) e testes das regras e dos erros |
| `ports` | `ports/ports.go` | `AccountRepository` (a porta própria que já existia), `KeySource`, `TokenVerifier`, `Revoker`, `Clock` |
| `usecases` | `usecases/resolve_account.go` | `AccountResolver`: achar pelo `sub`, juntar por e-mail verificado, criar, reler após conflito |
| `usecases` | `usecases/sign_in.go` | `SignIn`: verificar, resolver (prazo de 5 s para o banco) e emitir os tokens de 24 h e 7 dias |
| `usecases` | `usecases/revoke_grant.go` | `RevokeGrant`: recusa código vazio e chama a porta `Revoker` |
| `usecases` | `usecases/fakes_test.go`, `resolve_account_test.go`, `sign_in_test.go`, `revoke_grant_test.go` | testes com fakes das portas |
| `adapters` | `adapters/handler.go`, `adapters/dto.go` | handler HTTP (`MaxBytesReader` de 16 KB, prazo de 6 s, linha `auth_apple`), DTOs e `validInput` (8 KB por campo) |
| `adapters` | `adapters/jwks.go` | `KeyCache` com `singleflight` (também usado pela u4, para as chaves OIDC do Google) |
| `adapters` | `adapters/verifier.go` | `Verifier` do identityToken |
| `adapters` | `adapters/revoker.go` | revogador com `client_secret` ES256 |
| `adapters` | `adapters/account_repository.go` | liga o `UserRepository` compartilhado à porta `AccountRepository` |
| `adapters` | `adapters/*_test.go`, `adapters/load_test.go` | testes do handler, do cache, do verificador e do revogador, e o teste de carga (tag `load`) |

Arquivos removidos do nível raiz (todos criados por esta unidade): `account_resolver.go`, `account_resolver_test.go`, `handler.go`, `handler_test.go`, `helpers_test.go`, `jwks.go`, `jwks_test.go`, `load_test.go`, `revoker.go`, `revoker_test.go`, `verifier.go` e `verifier_test.go`.

Ajustes fora de `internal/appleauth/`:

- `cmd/api/main.go`: imports `appleauthAdapters`, `appleauthDomain` e `appleauthUsecases`. A montagem passa a ser `KeyCache` → `Verifier` → `AccountResolver` → `SignIn` → `Handler`, e `WithAppleRevoker(usecases.NewRevokeGrant(revoker))`. Na u4, `buildStorePurchases` continua usando o mesmo cache de chaves: só o import mudou (`appleauthAdapters.NewKeyCache`, `appleauthDomain.ErrUnknownKID`). Nada mudou dentro de `internal/storepurchase/`.
- `internal/shared/adapters/apple_integration_test.go`: só os imports (`usecases.NewAccountResolver`, `domain.Claims`).
- `internal/user/ports/deps.go`: só o comentário da interface `AppleRevoker`, que não mudou.
- `scripts/load_apple_auth.sh`: o pacote passa a ser `./internal/appleauth/adapters/`.

Diferenças pequenas, sem mudança de comportamento:

- O caso de uso `RevokeGrant` também recusa código vazio antes de chamar a Apple. O `Revoker` continua com a mesma checagem e devolve o mesmo texto de erro (`appleauth: empty authorization code`).
- O caso de uso `SignIn` devolve um `domain.SignInError` com a etapa que falhou (`verify`, `resolve`, `resolve_timeout`, `tokens`), e o handler traduz isso para os mesmos status e `error_kind` de antes. Isso substitui a lógica que antes ficava toda no handler.
- Testes novos, além dos realocados: `TestCanLinkByEmail`, `TestTokenErrorIsInvalidTokenWithReason`, `TestSignInErrorUnwraps`, cinco testes de `SignIn`, três de `RevokeGrant` e `TestHandler_TokenGenerationErrorIs500`. O antigo `TestHandler_DefaultTimeouts` confere os 6 s do handler e os 5 s de `usecases.DefaultDBTimeout`, e o teste de prazo do banco ajusta o prazo com `SignIn.WithDBTimeout`.

Resultados depois da reorganização:

| Comando | Resultado |
|---|---|
| `go -C …/runmid-api build ./...` | ok |
| `go -C …/runmid-api vet ./...` (e `go vet -tags load ./internal/appleauth/...`) | ok, sem avisos; `gofmt -l` vazio |
| `go test ./internal/appleauth/... ./internal/user/... ./internal/storepurchase/... -count=1 -race` | todos `ok` (appleauth: 99 execuções `=== RUN`, contando subtestes; eram 80) |
| Cobertura `go test ./internal/appleauth/... -coverprofile` | **89,4%** no total (`adapters` 88,9%, `domain` 100%, `usecases` 88,8%); antes, 87,9%; meta ≥ 80% |
| `TEST_DATABASE_URL=postgres://localhost:5432/postgres?sslmode=disable go test ./internal/shared/adapters/... -run 'Apple\|LowerEmail' -count=1 -race -v` | 3/3 PASS |
| `LOAD_SECONDS=5 bash scripts/load_apple_auth.sh` (em memória) | 100/100 com 200, p50 1,1 ms, p95 1,6 ms, 1 busca de chaves |
| `LOAD_SECONDS=3` com `TEST_DATABASE_URL` (Postgres local) | 60/60 com 200, p50 3,9 ms, p95 6,1 ms |

Continua sem commit, sem push e sem deploy.

## Antes do deploy (mantenedor)

1. Criar no Secret Manager `APPLE_SIGNIN_KEY_P8`, `APPLE_SIGNIN_KEY_ID` e `APPLE_TEAM_ID`, com os valores do portal Apple Developer.
2. Rodar `make apple-config` (põe `APPLE_BUNDLE_IDS` e os três segredos no serviço) antes do push, porque o CI só troca a imagem.
3. Se o `DATABASE_URL` de produção usar `-pooler`, criar `DATABASE_URL_DIRECT` e incluí-lo no serviço.
4. Ensaiar a migração numa branch do Neon.
5. Fazer o deploy fora da janela de rollout das lojas.
