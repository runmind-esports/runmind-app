# Instruções de teste — U4 u4-api-compras

## Ferramentas

- **Testes:** `testing` do Go e `httptest`, com servidores falsos da App Store Server API, da Play Developer API e do emissor OIDC.
- **Assinatura JWS:** os certificados de teste são gerados no próprio teste.
- **Integração:** Postgres de teste no padrão do repositório.

## Comandos desta unidade (rodam a partir da raiz do `runmid-app`)

1. Unidade e handler:

   `cd ../runmid-api && go test ./internal/storepurchase/... ./internal/subscription/... -count=1`

2. Concorrência da posse, só com Postgres local:

   `cd ../runmid-api && go test ./internal/storepurchase/... -run 'Ownership|Concurrent' -count=1 -race`

3. Cobertura, como comando separado:

   `cd ../runmid-api && go test ./internal/storepurchase/... -coverprofile=/tmp/u4.cov -count=1 && go tool cover -func=/tmp/u4.cov`

## Cobertura

- A meta é 80% ou mais das linhas de `internal/storepurchase`.
- O Build and Test confere essa meta na suíte completa.

## Dublês e dados

- As lojas são simuladas por servidores falsos; nenhuma chamada real é feita.
- Tokens e IDs são fictícios.
- Nenhum segredo real vai para os testes.
