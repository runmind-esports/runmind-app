# Componentes de tela — U2 u2-login

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: L1, L4 e L6;
- `inception/refined-mockups/design-system-mapping.md`;
- contratos 5, 6 e 7 de `inception/contract-design/contract-summary.md`.

## Hierarquia

```
LoginScreen (L1, da U1, ampliada)        (rota login; sempre tema claro)
  ProviderButton x3-4                     (Google, Strava, Garmin, Apple só iOS)
  ProcessingView (L4)                     ("Conectando com <provedor>…" + [ Cancelar ])
  LoginErrorView (L6)                     ("Não foi possível entrar com <provedor>" + [ Tentar de novo ])

ReauthSheet                               (folha sobre a tela atual)
  título "Confirme que é você"
  ProviderButton x3-4
  ProcessingView / LoginErrorView dentro da folha
  [ Cancelar ]

SignOutConfirm                            (ConfirmDialog da U1)
```

## Componentes e responsabilidades

| Componente | Entradas | O que faz |
|---|---|---|
| `LoginController` (ampliado da U1) | provedores, `ProviderReturns`, `Session` | estados `ready`, `atProvider(p)`, `exchanging(p)`, `failed(p)`; um login por vez |
| `StravaAuth` | `BuildConfig`, `ProviderReturns`, `LoginApi` | gera o `state`, monta a URL, registra o fluxo e troca o código em `/auth/strava` |
| `GarminAuth` | idem + PKCE | gera `state`, `verifier` e `challenge`, monta a URL, registra o fluxo e troca o código em `/auth/garmin` com o `verifier` |
| `AppleAuth` (só iOS) | sistema de Sign in with Apple, `LoginApi` | gera o `nonce` (SHA-256 para a Apple), pede a autorização e chama `/auth/apple` |
| `LoginApi` (ampliado) | `ApiClient` (U1) | `strava(code)`, `garmin(code, verifier, redirectUri)` e `apple(...)`, todos com 30 s e resposta `AuthResponse` |
| `Reauthenticator` (contrato 7) | `LoginController`, `Session` | `reauthenticate() -> Future<bool>`; abre a `ReauthSheet`; confere que o `sub` novo é o mesmo; troca os tokens sem passar pela guarda; uma chamada por vez |
| `SignOutAction` | `Session` | mostra a confirmação e chama `Session.signOut` |

## Mensagens (ARB PT/EN)

| Situação | PT |
|---|---|
| Botão | "Entrar com Google", "Entrar com Strava", "Entrar com Garmin", "Entrar com Apple" |
| L4 | "Conectando com <provedor>…" |
| L6 | "Não foi possível entrar com <provedor>" / [ Tentar de novo ] |
| Reautenticação | "Confirme que é você" / "Entre com a mesma conta" |
| Sair | "Sair da sua conta?" / [ Sair ] / [ Cancelar ] |

## Chaves de teste (`Key`)

`login_google`, `login_strava`, `login_garmin`, `login_apple`, `login_processing`, `login_cancel`, `login_error`, `login_retry`, `reauth_sheet`, `reauth_cancel`, `signout_confirm`.

## Acessibilidade

- Cada botão lê "Entrar com <provedor>". A L4 anuncia o estado e a L6 anuncia o erro.
- Alvos de 48 dp. O login é sempre claro e mantém o contraste de 4,5:1.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - `StravaAuth`: URL com os parâmetros da web, `state` conferido, troca e erro;
  - `GarminAuth`: `challenge` derivado do `verifier`, `redirectUri` enviado, `verifier` apagado ao terminar;
  - `AppleAuth`: `nonce` com hash, 401/503/30 s → L6, sem repetição;
  - 5 minutos → L6;
  - um login por vez;
  - `Reauthenticator`: `true` com o mesmo `sub`, `false` ao cancelar, `false` com `sub` diferente, chamadas simultâneas com um resultado só;
  - `SignOutAction`: cancela as requisições e limpa a sessão.
- **Telas, com teste depois:**
  - L1 com quatro botões no iOS e três no Android;
  - L4 com [ Cancelar ];
  - L6 com [ Tentar de novo ];
  - folha de reautenticação;
  - confirmação de Sair.
