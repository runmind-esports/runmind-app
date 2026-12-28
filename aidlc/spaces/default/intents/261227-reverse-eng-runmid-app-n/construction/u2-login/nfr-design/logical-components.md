# Componentes lógicos — U2 u2-login

Fontes: `construction/u2-login/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u2-login/functional-design/frontend-components.md` e `functional-spec.md` (functional-spec); `inception/contract-design/contract-summary.md` (contract-summary), contratos 1, 4, 6 e 7; `construction/u1-esqueleto/nfr-design/logical-components.md`; `security-design.md` e `performance-design.md` desta etapa.

A U2 é uma unidade `ui`: não tem servidor nem infraestrutura própria. Ela usa os endpoints de login que já existem, a rota da U3 e os arquivos da U5.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `LoginController` (ampliado) | um login por vez; estado no quadro seguinte; fim garantido | `ProviderReturns`, auths, `Session` | estado `failed` (L6) | login |
| `StravaAuth` | `state`, URL, troca em 30 s | `BuildConfig`, `ProviderReturns`, `LoginApi` | L6 | login Strava |
| `GarminAuth` | `state`, PKCE S256, troca com `verifier` | idem, `crypto` | L6 | login Garmin |
| `AppleAuth` (só iOS) | `nonce` em memória; 401/503/30 s → L6 | `sign_in_with_apple`, `LoginApi` | L6 | login Apple |
| `LoginApi` (ampliado) | 3 rotas, sem repetição | `ApiClient` (U1) | `ApiError` | login |
| `ProviderReturns` (ampliado, U1) | retorno https; `state`, `verifier`, `expectedSub` no fluxo; `orphanReturns` para o arranque a frio | `SecureStore`, `app_links`, `flutter_web_auth_2`, `url_launcher` | link descartado; fluxo expira em 5 min | todos os retornos de provedor |
| `Reauthenticator` (contrato 7) | uma por vez; mesma conta | `LoginController`, `Session` | `false`; a ação não acontece | U13 |
| `SignOutAction` | confirmação e `Session.signOut` | `Session` | — | sessão |
| `ErrorReporter` (ampliado, U1) | padrão das URLs de callback; evento `login_failed` | `BuildConfig` | o app segue | relatórios |
| `BuildConfig` (ampliado, U1) | 3 chaves novas obrigatórias, `https` | `--dart-define-from-file` | arranque falha nomeando a chave | todo o app |
| Manifestos Android por sabor | `intent-filter` https com `autoVerify` | `assetlinks.json` da U5 | sem `verified`: retorno abre a web, fluxo expira | login e U6 |

## Isolamento

- Só o `ProviderReturns` lê e escreve o fluxo pendente, com `state`, `verifier` e `expectedSub` (contrato 6, como na U1).
- Só a `Session` grava tokens. Os auths entregam o `AuthResponse`; o `LoginController` ou o `Reauthenticator` chamam a `Session`.
- As telas não conhecem `dio` nem o pacote da Apple, só os estados do `LoginController`.
- O `nonce` nunca sai do `AppleAuth`.

## Dependências externas

| Dependência | Unidade | Sem ela |
|---|---|---|
| `POST /api/v1/auth/apple` | U3 | o login Apple dá L6; os outros seguem |
| arquivos de associação por sabor | U5 | Strava e Garmin não voltam ao app; L6 depois de 5 min |
| `redirect_uri` `https://<WEB_ORIGIN>/auth/garmin/callback` registrado no Garmin | portal do Garmin (open item do contrato 4) | o detalhe do Garmin não começa |

## Pacotes novos

`sign_in_with_apple` e `crypto` (tech-stack-decisions). Nenhum outro.

## Qualidade

- Lógica com teste antes (RED → GREEN): os auths, `LoginController`, `Reauthenticator`, `SignOutAction` e as extensões do `ProviderReturns` e do `ErrorReporter`.
- Telas com teste de widget depois.
- `scripts/check_coverage.sh` da U1 mantém o piso de 60% de linhas; `flutter analyze` sem erros.
