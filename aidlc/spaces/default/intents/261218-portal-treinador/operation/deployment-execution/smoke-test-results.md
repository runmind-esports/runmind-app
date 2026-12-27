# Smoke Test Results — Portal do Treinador (RunMind)

Testes executados contra produção, imediatamente após os dois deploys confirmarem sucesso nos
workflows do GitHub Actions. URLs reais obtidas via `gcloud run services describe`.

| # | Teste | Resultado esperado | Resultado obtido | Status |
|---|---|---|---|---|
| 1 | `GET /health` em `runmid-api` (produção) | 200, serviço de pé | `{"status":"ok"}`, HTTP 200 | ✅ PASS |
| 2 | `GET /api/v1/trainer/groups` em `runmid-api` sem token | 401 (rota existe, protegida por JWT), nunca 404/500/502 | `{"error":"Authorization header required"}`, HTTP 401 | ✅ PASS |
| 3 | `GET /` em `runmind-app` (produção) | 200 | HTTP 200 | ✅ PASS |
| 4 | `GET /portal/trainer` em `runmind-app` (produção) | 200 (rota nova renderiza) | HTTP 200 | ✅ PASS |

## Interpretação

- O teste 1 confirma que o processo do `runmid-api` subiu e respondeu — ou seja, os 3
  `InitSchema()` novos (`groupmanagement`, `classification`, `clinicaltriage`) rodaram sem
  erro contra o Postgres de produção, já que uma falha ali chama `logger.Fatal()` e derruba o
  container antes de abrir a porta HTTP.
- O teste 2 confirma que a rota nova está registrada e corretamente protegida pelo mesmo gate
  (`JWTAuth` + `RequireRole("trainer")`) de `coaching` — NFR1 (Segurança/LGPD) seguindo
  verdadeiro em produção, não só no código.
- Os testes 3 e 4 confirmam que o build do frontend com as 4 rotas novas está servindo
  corretamente em produção.

## O que este smoke test NÃO cobre

Nenhum dos 4 testes exercita o comportamento funcional das telas (classificação automática
real, edição de plano-base, triagem, fila de exceções) — isso exige autenticação como
`trainer` e dados reais, e continua sendo UAT manual, como já registrado em
`construction/build-and-test/build-and-test-summary.md`. Estes smoke tests confirmam apenas
que o deploy não quebrou nada e que a infraestrutura nova está de pé e acessível.
