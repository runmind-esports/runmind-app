# Instruções de teste — U3 u3-api-apple

## Ferramentas

- **Testes:** `testing` do Go e `net/http/httptest`, com um servidor falso de chaves da Apple e um repositório falso.
- **Integração:** Postgres de teste no padrão do repositório; o `DATABASE_URL` vem do ambiente local.

## Comandos desta unidade (rodam a partir da raiz do `runmid-app`)

0. Linha de base do executor (Passo 2, conferida em 27/dez/2026 antes de qualquer mudança: todos os pacotes `ok`):

   `go -C ../runmid-api test ./internal/user/... ./internal/shared/... -count=1`

1. Unidade e handler:

   `cd ../runmid-api && go test ./internal/appleauth/... ./internal/user/... -count=1`

2. Repositório e integração (precisa do Postgres local):

   `cd ../runmid-api && go test ./internal/shared/adapters/... -run 'Apple|LowerEmail' -count=1`

3. Cobertura do pacote novo, como comando separado:

   `cd ../runmid-api && go test ./internal/appleauth/... -coverprofile=/tmp/u3.cov -count=1 && go tool cover -func=/tmp/u3.cov`

## Cobertura

- A meta é 80% ou mais das linhas de `internal/appleauth`, pelo piso do escopo `mvp`.
- O Build and Test confere essa meta na suíte completa.

## Dublês e dados

- **Chaves:** um par RSA é gerado no teste e exposto por `httptest` no formato JWKS.
- **Tokens:** assinados no teste, sem chamar a Apple.
- **Revogação:** um servidor falso faz o papel de `auth/token` e `auth/revoke`.
- **Dados pessoais:** só valores fictícios.
