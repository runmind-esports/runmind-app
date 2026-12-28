# Componentes de tela — U6 u6-integracoes

Fontes: `functional-spec.md` desta etapa; `inception/refined-mockups/mockups.md` (W1 e W2 sobre S1 e S2); contratos 5, 6 e 8 de `inception/contract-design/contract-summary.md`.

## Hierarquia

```
IntegrationsTab                    (rota settingsIntegrations, na SettingsShell da U1)
  IntegrationCard(strava)
  IntegrationCard(garmin)
  ConfirmDialog                    (desconectar)
```

## Componentes

| Componente | Entradas | O que faz |
|---|---|---|
| `IntegrationCard` | provedor, `IntegrationController` | logo, nome, estado em texto ("Conectado", "Desconectado", "Conectando…", "Falhou") e um botão por estado (Conectar, Desconectar, Tentar de novo) |
| `IntegrationController` (um por provedor) | `IntegrationsApi`, `ProviderAuth`, `ProviderReturns`, `IntegrationStatus` | estados `loading`, `connected`, `disconnected`, `busy(connect\|disconnect)`, `failed(lastAction)`; limite de 30 s depois do retorno; ignora toque repetido |
| `ProviderAuth` | o mesmo código de URL do login (U2): `StravaAuth.buildUrl` e `GarminAuth.buildUrl` (PKCE) | monta a URL e registra `register(provedor, connect)` |
| `IntegrationsApi` | `ApiClient` | `status(p)`, `connectStrava(code)`, `connectGarmin(code, verifier, redirectUri)`, `disconnect(p)` |
| `IntegrationStatus` (contrato 8) | `IntegrationsApi`, `Session` | cache em memória por sessão; `isConnected`, `anyConnected`, `changes()`; limpa ao fim da sessão |

## Chaves de teste (`Key`)

`integration_card_strava`, `integration_card_garmin`, `integration_connect_<p>`, `integration_disconnect_<p>`, `integration_retry_<p>`, `integration_confirm`.

## Acessibilidade

- O estado é dito em texto, além da cor. O botão lê "<ação> <provedor>".
- Alvos de 48 dp.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - `IntegrationController`:
    - conectar → Conectado só com o status `true`;
    - troca 200 com status `false` → Falhou;
    - 30 s → Falhou;
    - cancelado → Falhou;
    - desconectar confirmado → Desconectado;
    - "Tentar de novo" repete a última ação;
  - `IntegrationStatus`: `anyConnected`, aviso em `changes()` e limpeza ao fim da sessão.
- **Telas, com teste depois:**
  - os dois cartões em cada estado;
  - confirmação de desconectar;
  - nenhum cartão de Saúde.
