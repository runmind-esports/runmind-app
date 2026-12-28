# Desenho de segurança — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-requirements/security-requirements.md` (security-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-02); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec) e `rules.md`, BR1.1 a BR3.4; `inception/contract-design/contract-summary.md` (contract-summary), contrato 1. Código conferido no `runmid-api` em 27/dez/2026: `internal/shared/http/router.go` (`gin.New()` com `gin.Recovery()`, CORS aberto, `PublicGroup` sem middleware), `internal/garmin/adapters/handler.go` (`POST /auth/garmin` público), `pkg/auth/jwt_claims.go` (`GenerateLoginToken`, `GenerateRefreshToken`), `Makefile` (`--set-secrets` com o Secret Manager). Nenhum uso de `http.MaxBytesReader` hoje.

## Camadas do pedido

```
POST /api/v1/auth/apple   (grupo público, sem JWT)
  1. Limite de corpo: 16 KB (MaxBytesReader na rota)         -> 413
  2. Campos: presentes, não vazios, cada um ≤ 8 KB           -> 400 INVALID_INPUT
  3. Cabeçalho do JWT: alg == RS256, kid presente            -> 401
  4. Chave do kid (AppleKeyCache)                            -> 401 / 503
  5. Assinatura + iss + aud + exp/iat + sub                  -> 401
  6. nonce == hex(SHA-256(nonce cru)), tempo constante       -> 401
  7. Resolver conta (sub -> e-mail verificado -> nova)
  8. Tokens RunMind com o gerador existente                  -> 200
```

<!-- Text fallback: o pedido passa, em ordem, pelo limite de corpo (413), pela conferência dos campos (400), pelo algoritmo e kid do cabeçalho (401), pela chave da Apple (401 ou 503), pela assinatura e claims (401), pelo nonce (401), pela resolução da conta e, no fim, pela geração dos tokens (200). -->

Cada etapa só roda se a anterior passou. Nada da etapa 7 em diante roda com um token não conferido.

## Conferência do token (NFR2.1, NFR2.2, NFR2.3)

| Item | Como |
|---|---|
| Parser | `jwt.NewParser(jwt.WithValidMethods([]string{"RS256"}), jwt.WithIssuer("https://appleid.apple.com"), jwt.WithLeeway(60*time.Second), jwt.WithExpirationRequired())` |
| `alg` | `none` e HS* são recusados pelo `WithValidMethods` antes de qualquer chave ser buscada. O `Keyfunc` só devolve `*rsa.PublicKey`, nunca `[]byte`. |
| `kid` | lido do cabeçalho; ausente ou vazio → 401 sem busca |
| `aud` | o claim pode vir como texto ou lista. É aceito se algum valor estiver em `APPLE_BUNDLE_IDS` (lista separada por vírgula: `com.br.runmind.app,com.br.runmind.app.staging`). Comparação exata. |
| `sub` | não vazio, até 255 caracteres (tamanho da coluna) |
| `nonce` | `subtle.ConstantTimeCompare([]byte(claim), []byte(hex.EncodeToString(sha256(nonceCru))))` |
| `email_verified`, `is_private_email` | aceitos como `bool` ou como texto `"true"`/`"false"`; qualquer outro valor conta como falso |

**Replay (NFR4.4):** o `nonce` amarra o token à tentativa do app. Um token interceptado só serve com o `nonce` cru, que nunca sai do aparelho além deste pedido. Dentro da validade do token, repetir o mesmo pedido dá a mesma conta e nada novo é gravado (BR2.1).

## Junção por e-mail (NFR2.4)

- Só com `email_verified` verdadeiro, `is_private_email` diferente de verdadeiro e e-mail sem `@privaterelay.appleid.com` (comparação sem diferença de maiúsculas).
- O `UPDATE ... WHERE id = $2 AND apple_user_id IS NULL` garante no banco que um `apple_user_id` gravado nunca é trocado, mesmo com dois pedidos de `sub` diferentes para a mesma conta ao mesmo tempo.
- Nenhum outro campo da conta muda na junção: `email`, nomes e `username` ficam como estão.

## Logs sem dado pessoal (NFR2.5)

- O handler escreve uma linha só por pedido, montada por um tipo próprio (`appleAuthLog`) que tem só os campos permitidos: `event`, `result`, `duration_ms`, `keys_fetch`, `sub_hash`, `user_id` (id interno) e, nos 500, `error_kind`.
- `sub_hash` = os 8 primeiros caracteres hexadecimais de SHA-256 do `sub`.
- Erros de biblioteca (`jwt`, `lib/pq`) não vão como `Err(err)`, porque a mensagem pode conter o token ou o e-mail. Vai só uma classificação (`error_kind`: `db_timeout`, `db_error`, `token_gen_error`, `jwks_fetch_error`).
- O corpo do pedido nunca é registrado; o `gin.Recovery()` atual não registra corpo.

## Rota pública e abuso (NFR2.7) — decisão sobre limite de taxa (R-02)

- **Limite de corpo:** um middleware só desta rota, registrado no grupo `/auth` junto com `POST /apple`: `c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 16<<10)`. Ao ler, um `*http.MaxBytesError` vira 413. Não é global, para não mudar as outras rotas (C-T1).
- **Campo maior que 8 KB:** 400 `INVALID_INPUT`, conferido antes de qualquer decodificação do JWT.
- **Sem limite de taxa por IP na v1 (decisão):**
  - o custo de um pedido inválido é pequeno: no pior caso, uma verificação RSA, sem banco e sem rede, porque a busca de chaves tem a janela de 60 s (performance-design.md);
  - o Cloud Run não tem limite de taxa nativo, e o Cloud Armor exige um balanceador de carga na frente, que é infraestrutura nova fora do escopo desta unidade;
  - o limite em memória por instância não vale com várias instâncias e traria código novo no caminho de todos os logins.
- **Sinal de abuso:** a métrica de pedidos por `result` (observability-design.md) mostra um pico de `INVALID_APPLE_TOKEN`. Um alerta avisa quando passa de 300 em 15 min, cerca de 10 vezes o pico esperado [assumption]. Se acontecer, a revisão é pôr um limite (Cloud Armor ou em memória) numa unidade própria, fora da janela de rollout.

## Segredos e configuração (NFR2.6)

| Valor | Origem | Observação |
|---|---|---|
| `APPLE_BUNDLE_IDS` | variável de ambiente do Cloud Run | não é segredo; sem valor, o serviço não sobe |
| `JWT_SECRET` | Secret Manager (`--set-secrets`), já existe | o mesmo dos outros logins |
| URL do JWKS da Apple | constante no código (`https://appleid.apple.com/auth/keys`) | pública; nos testes, injetada por construtor para o `httptest` |

- A U3 não usa chave privada da Apple (a revogação é da U13).
- O `scripts`/CI atual já roda `go vet` e `go test -race`. A busca por segredo no diff é revisão manual no Code Generation.

## Tokens devolvidos (NFR2.8)

- `GenerateLoginToken(user, cfg, 24*time.Hour)` e `GenerateRefreshToken(user, cfg, 7*24*time.Hour)`, os mesmos de Strava e Garmin. Um teste compara os claims com o login Garmin (mesmos campos, mesmo `iss`, mesma validade).

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Token forjado | RS256 só, `Keyfunc` só RSA, chave pelo `kid` | NFR2.1 |
| Token de outro app | `aud` exato na lista configurada | NFR2.2 |
| Replay | `nonce` com SHA-256 em tempo constante | NFR2.3 |
| Tomada de conta pelo e-mail | só e-mail verificado e não privado; `apple_user_id IS NULL` no `UPDATE` | NFR2.4 |
| Vazamento por log | linha única com campos permitidos; `sub_hash` | NFR2.5 |
| Segredo no código | Secret Manager; bundle IDs por ambiente | NFR2.6 |
| Abuso da rota pública | 16 KB, 8 KB por campo, janela de 60 s para `kid`; sem limite de taxa na v1, com alerta | NFR2.7 |
| Tokens diferentes dos outros logins | mesmo gerador e validade | NFR2.8 |
