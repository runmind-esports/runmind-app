# Decisões de tecnologia — U3 u3-api-apple

A U3 não traz tecnologia nova. Ela usa o que o `runmid-api` já tem (`go.mod`), e o único pacote novo é da biblioteca padrão estendida.

| Assunto | Decisão | Por quê | Alternativa descartada |
|---|---|---|---|
| Linguagem e servidor | Go 1.25 e Gin, no `runmid-api` | é onde ficam os outros logins (Google e Garmin); C-T1 | serviço novo, que seria mais um deploy e quebraria C-T1 |
| JWT da Apple | `golang-jwt/jwt/v5`, já usado, com `jwt.WithValidMethods([]string{"RS256"})` | já está no projeto e cobre RS256 com `kid` | `lestrrat-go/jwx`, que é dependência nova sem ganho aqui |
| Chaves da Apple (JWKS) | leitor próprio de `auth/keys` (`n`, `e` → `rsa.PublicKey`) com cache em memória | são cerca de 40 linhas, sem dependência nova | biblioteca de JWKS, que traz mais uma dependência |
| Busca única | `golang.org/x/sync/singleflight` | evita várias buscas simultâneas (NFR9.2) | `sync.Mutex`, que também serve mas é mais código |
| Banco | Postgres (Neon) via `lib/pq`, com migração SQL no padrão do repositório | já é o banco | — |
| Logs | `zerolog`, já usado | NFR8.1 | — |
| Testes | `testing` do Go, `httptest` para o servidor de chaves falso e banco de teste no padrão do repositório | NFR5 | — |

## Testes (NFR5)

| ID | Requisito |
|---|---|
| NFR5.1 | Cada regra BR1.1 a BR3.4 tem ao menos um teste. O teste é escrito antes da implementação, primeiro falhando e depois passando, como no Flutter. |
| NFR5.2 | `go vet` e `go test ./...` passam antes do deploy. |
