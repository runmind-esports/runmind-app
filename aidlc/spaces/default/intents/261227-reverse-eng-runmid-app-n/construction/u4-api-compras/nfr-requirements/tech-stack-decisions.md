# Decisões de tecnologia — U4 u4-api-compras

Fontes: `inception/requirements-analysis/requirements.md` (requirements), NFR5, C-T1 e C-T3; `construction/u4-api-compras/functional-design/rules.md` (rules), BR2.1, BR2.2, BR5.1 e BR6.1; `construction/u3-api-apple/nfr-requirements/tech-stack-decisions.md`, para o leitor de chaves e o `singleflight`; o `go.mod` do `runmid-api` (Go 1.25, Gin, `golang-jwt/jwt/v5`, `lib/pq`, `zerolog`, `golang.org/x/oauth2`, `golang.org/x/sync` como indireta), conferido em 27/dez/2026.

A U4 não traz tecnologia nova. Ela usa o que o `runmid-api` já tem e evita SDKs grandes das lojas.

| Assunto | Decisão | Por quê | Alternativa descartada |
|---|---|---|---|
| Linguagem e servidor | Go 1.25 e Gin, no `runmid-api`, dentro de `internal/subscription` | é onde já ficam a assinatura do Stripe e o `/user/me/tier`; C-T1 | serviço novo, que seria mais um deploy e quebraria C-T1 |
| App Store Server API | cliente HTTP próprio; JWT ES256 de acesso assinado com `golang-jwt/jwt/v5` | são poucas rotas (busca da transação e do estado da assinatura); `golang-jwt` já está no projeto | biblioteca de terceiros para a App Store (a Apple não publica uma oficial em Go), que traz mais uma dependência |
| JWS da Apple (`signedTransactionInfo`, `signedPayload`) | `crypto/x509` da biblioteca padrão para a cadeia `x5c` até o Apple Root CA - G3, e `golang-jwt` com `WithValidMethods([]string{"ES256"})` | sem dependência nova; o certificado raiz é público e fica no código | aceitar o JWS sem conferir a cadeia, que permitiria payload forjado |
| Play Developer API | cliente HTTP próprio para `purchases.subscriptionsv2.get` e `subscriptions.acknowledge`, com token de `golang.org/x/oauth2/google` a partir do JSON da conta de serviço | `golang.org/x/oauth2` já é dependência direta; são duas chamadas | `google.golang.org/api/androidpublisher/v3`, que é uma dependência grande para duas chamadas |
| Credencial do Play | JSON da conta de serviço no Secret Manager (BR6.1) | é o que a regra pede e o padrão dos outros segredos | identidade da própria conta de serviço do Cloud Run, sem chave; fica como melhoria se o Play Console aceitar essa conta |
| Token OIDC do Pub/Sub | o mesmo leitor de chaves com cache da U3, apontando para as chaves públicas do Google, e `golang-jwt` com RS256 | reaproveita código da U3, sem dependência nova | `google.golang.org/api/idtoken`, que é dependência nova |
| Busca única | `golang.org/x/sync/singleflight` | evita buscas simultâneas de chaves e de tokens (NFR9.5, NFR9.6) | `sync.Mutex`, que serve mas é mais código |
| Banco | Postgres (Neon) via `lib/pq`; tabelas novas em `InitSchema` | já é o banco e o padrão do repositório (NFR9.15) | ferramenta de migração nova |
| Logs | `zerolog`, já usado | NFR8.1, NFR8.2 | — |
| Testes | `testing` do Go, `httptest` para as lojas falsas e para o Pub/Sub, banco de teste no padrão do repositório | NFR5 | — |

## Testes (NFR5)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.1 | Cada regra BR1.1 a BR6.2 e cada caso de borda da tabela da `functional-spec.md` tem ao menos um teste. O teste é escrito antes da implementação, primeiro falhando e depois passando, como no Flutter. | revisão do plano de código; pares de commit RED → GREEN |
| NFR5.2 | As lojas e o Pub/Sub são sempre falsos nos testes: JWS assinados por uma cadeia de teste, com a raiz de teste injetada só no teste. Nenhum teste chama a Apple ou o Google de verdade. | revisão; testes rodam sem rede |
| NFR5.3 | `go vet` e `go test ./...` passam antes do deploy, incluindo os testes atuais do Stripe. | saída dos dois comandos anotada no deploy |
