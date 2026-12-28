# Especificação funcional — U6 u6-integracoes

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U6) e `unit-of-work-story-map.md`: a U6 entrega cartões e conexão da **US8.1** (`inception/user-stories/stories.md`), AC8.1.1, AC8.1.4 e AC8.1.5; AC8.1.6 é da U5;
- `inception/requirements-analysis/requirements.md`: FR8.1, FR8.3, FR8.4 e NFR3;
- `inception/contract-design/contract-summary.md`:
  - contrato 5 (`ProviderReturns`) e contrato 6 (`ApiClient`, rota `settingsIntegrations`), da U1;
  - contrato 8 (`IntegrationStatus`), de que esta unidade é dona;
  - contrato 4, arquivos da U5;
- `inception/domain-design/decisions.md`: ADR-003 (retorno por Universal Link/App Link nos caminhos da web) e ADR-007 (Saúde fora da v1);
- `inception/refined-mockups/mockups.md`: W1 e W2 sobre S1 e S2;
- o backend atual: `runmid-api/internal/strava/adapters/handler.go` e `internal/garmin/adapters/handler.go`;
- `construction/u2-login/functional-design/functional-spec.md`: a montagem das URLs de Strava e Garmin. É o ponto de integração que esta unidade reaproveita.

A U6 é uma unidade de tela (`ui`). O backend não muda.

## Endpoints usados (conferidos no código em 27/dez/2026)

| Ação | Endpoint | Pedido | Resposta usada |
|---|---|---|---|
| Estado Strava | `GET /api/v1/strava/status` | — | `{connected}` (mais `athleteId`, `expiresAt`, `isExpired`, ignorados) |
| Estado Garmin | `GET /api/v1/garmin/status` | — | `{connected}` (mais `garminUserId`, `expiresAt`, `isExpired`) |
| Conectar Strava | `POST /api/v1/strava/token` | `{code}` | 200 = conectado |
| Conectar Garmin | `POST /api/v1/garmin/token` | `{code, codeVerifier, redirectUri}` | 200 = conectado |
| Desconectar | `DELETE /api/v1/strava/disconnect`, `DELETE /api/v1/garmin/disconnect` | — | 2xx = desconectado |

Todas usam a sessão e o limite de 30 s do `ApiClient`. `isExpired` não muda o cartão: o servidor renova o token do provedor sozinho.

## Fluxo 1 — Abrir Integrações

1. A rota `settingsIntegrations` (aba da `SettingsShell` da U1) abre e mostra dois `IntegrationCard`: Strava e Garmin, nas duas plataformas.
2. Cada cartão pede o próprio status em paralelo. Enquanto espera, mostra esqueleto.
3. **Resultado:** `connected: true` → **Conectado**; `false` → **Desconectado**; falha → **Falhou**, com "Tentar de novo", que pede o status de novo.
4. Não há cartão de Saúde nem de Google Health (ADR-007, W1).

## Fluxo 2 — Conectar (AC8.1.1, AC8.1.4)

1. Toque em "Conectar": o cartão vai para **Conectando**.
2. O app monta a URL como no login (U2). O Strava usa `state`, e o Garmin usa PKCE com `verifier` e `challenge`. O fluxo é registrado no `ProviderReturns` como `register(<provedor>, connect)`.
3. A URL abre no **navegador do sistema**, nunca numa WebView (AC8.1.1, NFR3).
4. O retorno chega por Universal Link/App Link em `/auth/<provedor>/callback`. O `ProviderReturns` entrega a esta unidade o retorno de um fluxo `connect`. Um retorno de `login` vai para a U2.
5. O app troca o código em `/strava/token` ou `/garmin/token`.
6. **Resultado:** com 200, o cartão relê o status e só fica **Conectado** se ele confirmar `connected: true`. Assim o estado bate com o `runmid-api` (AC8.1.1).
7. **Falha:** cancelamento no navegador, erro do provedor, retorno recusado, troca com erro, ou 30 s em Conectando depois do retorno → **Falhou** com "Tentar de novo" (AC8.1.5). Sem retorno em 5 minutos, o fluxo expira e o cartão vai para **Falhou**.

## Fluxo 3 — Desconectar (AC8.1.1, AC8.1.4)

1. Toque em "Desconectar": `ConfirmDialog` "Desconectar <provedor>? O coach deixa de ver seus treinos de lá." com [ Desconectar ] e [ Cancelar ].
2. Com [ Desconectar ], o cartão vai para **Conectando**, com o texto "Desconectando…", e chama o `DELETE`.
3. **Resultado:**
   - 2xx: relê o status e fica **Desconectado**;
   - falha ou 30 s: **Falhou**, com "Tentar de novo", que repete a desconexão.

## Fluxo 4 — Informar as outras unidades (contrato 8)

O `IntegrationStatus` guarda em memória o último status confirmado de cada provedor:
- `isConnected(provider)` responde para um provedor;
- `anyConnected()` diz se algum está conectado;
- `changes()` avisa quem estiver ouvindo a cada mudança confirmada.

Na primeira chamada de uma sessão, ele busca os dois status. Ao fim da sessão (`ended`), limpa tudo. Quem usa: U7 (passo Conectar apps), U8 (alerta W13) e U11 ("Conecte seu Strava").

## Máquina de estados do cartão

```mermaid
stateDiagram-v2
  [*] --> Carregando
  Carregando --> Conectado: status connected true
  Carregando --> Desconectado: status connected false
  Carregando --> Falhou: erro
  Desconectado --> Conectando: Conectar
  Conectado --> Conectando: Desconectar confirmado
  Conectando --> Conectado: troca 200 e status true
  Conectando --> Desconectado: DELETE 2xx e status false
  Conectando --> Falhou: cancelado, erro, 30 s ou 5 min
  Falhou --> Conectando: Tentar de novo (repete a ação)
  Falhou --> Carregando: Tentar de novo (status)
```
<!-- Text fallback: o cartão carrega o status e fica Conectado, Desconectado ou Falhou; Conectar e Desconectar passam por Conectando; o fim confirmado pelo status leva a Conectado ou Desconectado; cancelamento, erro, 30 s ou 5 minutos levam a Falhou; Tentar de novo repete a última ação ou o status. -->

## Casos de borda

| Caso | Comportamento |
|---|---|
| Um cartão conectando e toque no outro | permitido: um fluxo pendente por provedor no `ProviderReturns` |
| Toque repetido em Conectar | ignorado enquanto está Conectando |
| Login (U2) em andamento e conexão | não acontece: a conexão só existe com sessão, dentro de Configurações |
| Troca 200, mas o status diz `false` | **Falhou**; o estado do servidor vale |
| Conta Strava já ligada a outro usuário (erro do servidor) | **Falhou** com a mensagem genérica |
| Arquivos da U5 fora do ar | o retorno abre a web, o fluxo expira em 5 min e o cartão vai para **Falhou** |
| Fonte em 200% | o cartão cresce na altura e o botão continua visível |

## Fora do escopo

- Saúde (AC8.1.2 e AC8.1.3), que saiu da v1 pelo ADR-007.
- Os arquivos de associação (AC8.1.6), que são da U5.

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC8.1.1 | Fluxos 1 a 3 |
| AC8.1.4 | Fluxos 2 e 3 (Garmin nas duas plataformas) |
| AC8.1.5 | Fluxo 2, passo 7; máquina de estados |
