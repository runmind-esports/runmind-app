# Instruções de testes de segurança

As metas vêm dos NFR2.x (segurança) e NFR3.x (privacidade e LGPD) das unidades. O app trata dado de saúde e de pagamento, então os itens abaixo têm prioridade.

## 1. Verificações automatizadas (rodaram nesta etapa)

| Verificação | Comando | Resultado |
|---|---|---|
| Segredo versionado no app | `make secrets` (`scripts/check_secrets.sh`: `env/*.json` real, `*.jks`, `*.keystore`, `*.p12`, `*.p8`, `*.mobileprovision`, `sentry.properties`) | OK |
| Teste do próprio verificador | `sh scripts/test_check_secrets.sh` | 7/7 ok |
| Busca no binário (casos sintéticos) | `sh scripts/test_scan_binary.sh`: chaves do env, UTF-16, SDKs proibidos (RevenueCat, FirebaseCrashlytics, `purchases_flutter`), token do Sentry, permissões de Saúde | 13/13 ok |
| O build de release não vaza segredo | `sh scripts/test_release_build.sh` (dry-run; a saída nunca contém `KEYSTORE_PASSWORD`, `KEY_PASSWORD` ou `SENTRY_AUTH_TOKEN`) | 6/6 ok |
| SDK proibido | `make crashlytics-gate` | OK |
| Entitlements | `test/release/entitlements_test.dart`: sem HealthKit; Sign in with Apple e Associated Domains por sabor | passou (F3) |
| Filtro de relato de erros | `test/core/observability/error_reporter_*_test.dart`: lista de permissão, scrub de `appleAuthorizationCode`, UUIDs `[removido]` | passou (F3) |
| Texto sensível da triagem | `test/core/network/api_client_sensitive_test.dart`, `test/features/triage/adr006_no_persistence_test.dart` | passou (F3) |
| Validação de tokens da Apple (u3) | `go test ./internal/appleauth/...`: assinatura RS256 contra JWKS falso, `iss`/`aud`/`exp`/`nonce`, `kid` desconhecido, revogação | ok, 89,4% |
| Validação de compras (u4) | `go test ./internal/storepurchase/...`: JWS da Apple com cadeia até a raiz, OIDC do Pub/Sub, posse por conta, idempotência, `-race` com Postgres | ok, 80,8%; 15 PASS com Postgres |
| `/.well-known` sem spoofing de Host (u5) | UAT local, itens 4 a 7: Host trocado → 404; `X-Forwarded-Host` ignorado; `*.run.app` → 404; sem 3xx; `nosniff` | 7 PASS |
| Lint web | `npm run lint` | sem erro |

## 2. Verificações manuais antes das lojas (mantenedor)

| # | Item | Como | Passa quando |
|---|---|---|---|
| S1 | **`make scan-binary` no AAB e no IPA reais** | `make release-build TAG=vX.Y.Z+N` já roda o scan; ou `make scan-binary AAB=<aab> IPA=<ipa>`, com `~/.runmind/secret-values.txt` preenchido | nenhum valor real, nenhuma chave do env, nenhum SDK proibido, nenhuma permissão de Saúde; falso positivo (achado u14 R-01) é analisado e anotado |
| S2 | `check_badging.sh` no APK universal | `aapt2 dump badging` → `./scripts/check_badging.sh`, com `REQUIRED_TARGET_SDK` do dia | `minSdk` 28; `targetSdk` exigido; versão e build iguais ao `pubspec.yaml` |
| S3 | Relatório de privacidade iOS | Xcode Organizer → "Generate Privacy Report" | todo SDK tem manifesto; bate com `store/data-declarations.md` e `PrivacyInfo.xcprivacy` |
| S4 | ITMS-90683 (câmera) | e-mail de processamento do App Store Connect | sem aviso; com aviso, adicionar `NSCameraUsageDescription` numa correção (risco aceito no plano da u14) |
| S5 | Revogação da Apple na exclusão | item A10 de `integration-test-instructions.md`; conferir em appleid.apple.com que o app sumiu de "Apps que usam o ID Apple" | token revogado; conta apagada |
| S6 | Política de privacidade e páginas legais | abrir `/privacidade`, `/termos` e `/exclusao-de-dados`; conferir com as declarações das lojas | **pendente: edição adiada pelo usuário (AC12.1.2, NFR3.1, NFR3.2)**; bloqueia o envio |
| S7 | `/.well-known` em produção | `bash scripts/uat-well-known.sh https://runmind.com.br` (itens 8 e 9) | Team ID e SHA-256 reais; CDN da Apple e DAL do Google validam |
| S8 | Segredos do Cloud Run | conferir o alvo `deploy-with-secrets` (lista fechada com `DATABASE_URL_DIRECT`, `APPLE_*` e credenciais das lojas) antes do deploy de u3 e u4 | o serviço sobe; nenhuma credencial ausente (achado u4 R-01: ausência causa `logger.Fatal` no arranque) |

## 3. Fora do escopo desta etapa

- **DAST contra produção ou staging:** não há ambiente de staging do backend, e o plano não roda as etapas de operação.
- **Pentest externo:** não foi pedido.
- **SAST dedicado (gosec, semgrep):** não faz parte das práticas afirmadas. O `go vet`, o `very_good_analysis` estrito e o ESLint são os gates estáticos usados.
