# Especificação funcional — U11 u11-atividades

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U11) e `unit-of-work-story-map.md`: a U11 entrega a **US7.1** (`inception/user-stories/stories.md`), AC7.1.1 a AC7.1.3;
- `inception/requirements-analysis/requirements.md`: FR7.1 a FR7.3 e NFR9, para as listas de 500 itens;
- `inception/domain-design/decisions.md`: ADR-004 (lista no `runmid-api`; detalhe pela API v3 do Strava com o token curto de `/strava/access-token`, só em memória);
- `inception/contract-design/contract-summary.md`: contrato 6 (`ApiClient`, rotas `training` e `trainingActivity`, `ApiError`) e contrato 8 (`IntegrationStatus` da U6);
- `inception/refined-mockups/mockups.md`: W9 a W12; "Strava não conectado" leva à W1;
- o código atual: `runmid-api/internal/strava/adapters`, com `GetActivities`, `ActivityDTO` e `GetAccessToken`, e a web `src/features/training`, com `dashboard`, `week`, `history` e `ActivityDetailScreen`.

A U11 é uma unidade de tela (`ui`). Só o Strava, como no app atual (C-T5). As atividades do Garmin ficam fora da v1. O backend não muda.

## Endpoints usados (conferidos no código em 27/dez/2026)

| Ação | Endpoint | Detalhes |
|---|---|---|
| Lista de atividades | `GET /api/v1/strava/activities?page=<n>&per_page=30` | `{activities: ActivityDTO[], page, perPage, count}`. `count < perPage` = última página. 401 `STRAVA_NOT_CONNECTED` = sem Strava; 500 `STRAVA_API_FAILED` = falha |
| Token curto | `GET /api/v1/strava/access-token` | token do Strava para o detalhe (ADR-004), guardado só em memória |
| Detalhe | `GET https://www.strava.com/api/v3/activities/{id}` e `/activities/{id}/zones`, com `Authorization: Bearer <token curto>` | parciais (`splits_metric`), voltas, zonas de FC |

`ActivityDTO` traz os campos usados na tela:
- **identificação:** `id`, `name`, `type`/`sportType`, `isRun`, `startDateLocal`;
- **volume:** `distanceKm`, `movingTime`, `movingTimeFormatted`, `totalElevationGain`;
- **ritmo:** `pace`, `paceFormatted`;
- **corpo:** `averageHeartrate`, `maxHeartrate`, `hasHeartrate`, `averageCadence` e `calories`.

Isso fecha o open item "campos de `/strava/activities`".

**Atenção aos 401 e 404 do Strava.** Eles não são sessão vencida. O `ApiClient` da U1 trata todo 401 como sessão: renova e, no segundo 401, encerra a sessão. Conferido em `handler.go`:
- `/strava/activities` responde 401 `STRAVA_NOT_CONNECTED`;
- `/strava/access-token` responde 404 `STRAVA_NOT_CONNECTED` e 401 `STRAVA_TOKEN_EXPIRED`.

Esta unidade acrescenta ao `NetworkCore` da U1, e ao `ApiError` do contrato 6, uma variante nova: `ApiError.providerNotConnected`. Qualquer resposta com `code` `STRAVA_NOT_CONNECTED` ou `STRAVA_TOKEN_EXPIRED` vira essa variante, sem renovar, repetir nem encerrar a sessão. A regra olha o `code` antes da regra geral do 401. É uma mudança na U1 já construída e entra no plano de código desta unidade, com testes em `api_client_test.dart`.

## Fluxo 1 — Abrir Treino (AC7.1.1, AC7.1.3)

1. A rota `training` abre com três abas: **Dashboard**, **Semana** e **Histórico**.
2. **Sem Strava.** Se o `IntegrationStatus` (U6) diz `isConnected(strava) == false`, ou a lista responde `providerNotConnected`, as três abas mostram o CTA "Conecte seu Strava", que abre a aba Integrações (W1).
3. **Com Strava.** A tela pede a primeira página da lista. As três abas usam a mesma lista carregada, guardada em memória durante a sessão.

## Fluxo 2 — Dashboard (W9)

Com as atividades do mês atual em que `isRun` é verdadeiro, o Dashboard mostra:
- **Km no mês:** a soma de `distanceKm`;
- **Corridas:** a contagem;
- **Pace médio:** o tempo em movimento total dividido pela distância total, em min/km;
- **Última atividade:** o cartão da mais recente, com toque para o detalhe;
- **Gráfico:** os km das últimas 8 semanas, de segunda a domingo, no fuso do aparelho.

**Cobertura.** O Dashboard precisa de atividades desde a data mais antiga entre o início do mês e o início da 8ª semana para trás. O app pede páginas (`ensureCoverage(desde)`) até passar dessa data ou chegar à última página, com teto de 10 páginas (300 atividades).
- **Teto atingido antes da data:** os totais e as semanas cobertas aparecem. As semanas sem dados carregados mostram "sem dados" no gráfico, nunca zero.
- **`ensureCoverage` falhou:** os números já calculáveis aparecem, com uma faixa de erro e [ Tentar de novo ].
- **Primeira página falhou** (500 `STRAVA_API_FAILED`, rede, 30 s): `ErrorState` com [ Tentar de novo ].

## Fluxo 3 — Semana (W10)

1. O seletor de semana mostra segunda a domingo e começa na atual. Dá para voltar e avançar, sem passar da semana atual.
2. São 7 cartões de dia, cada um com as corridas do dia (nome, km e pace) ou "Descanso".
3. O resumo da semana mostra o total de km, o número de corridas e o tempo total.
4. **Semana mais antiga que a lista carregada:** pede as páginas seguintes até cobri-la, com no máximo 5 por vez.
   - Sem mais páginas: "Nenhuma corrida nesta semana".
   - Falha: "Não foi possível carregar esta semana" com [ Tentar de novo ]; o seletor continua funcionando.
   - Teto de 5 atingido sem cobrir: "Semana ainda não carregada" com [ Carregar ], que pede mais 5 páginas.

## Fluxo 4 — Histórico (W11, AC7.1.2)

1. Lista em ordem decrescente de `startDateLocal`, carregando 30 por página.
2. A próxima página é pedida quando a rolagem chega a 5 itens do fim.
3. Rola sem travar com 500 itens: a lista só desenha o que está na tela (NFR9).
4. **Fim da lista:** depois da última página, aparece "Fim do histórico".
5. **Falha numa página:** mantém os itens já carregados e mostra uma linha de erro com [ Tentar de novo ] no fim da lista.
6. **Puxar para atualizar:** recarrega a partir da página 1.

## Fluxo 5 — Detalhe da atividade (W12, AC7.1.2)

1. Toque numa atividade abre a rota `trainingActivity` com o `id`.
2. **Na hora, com a lista:** nome, data, distância, tempo em movimento, pace, elevação e, quando `hasHeartrate`, FC média e máxima, cadência e calorias. São as mesmas métricas da web.
3. **Em paralelo:** o app pede o token curto ao `runmid-api` e o detalhe e as zonas à API do Strava. Quando chegam, mostra:
   - parciais por km (tabela);
   - voltas;
   - gráfico de zonas de FC, só com FC.
4. **Respostas do detalhe.** O `StravaDetailClient` é uma exceção declarada ao contrato 6: o ADR-004 manda ler o detalhe no Strava, que é outro servidor e usa outro token. Por isso ele chama a API v3 fora do `ApiClient`, com 30 s por chamada. Assim, um erro do Strava nunca toca a sessão do RunMind.

   | Resposta | O que acontece |
   |---|---|
   | 200 do detalhe | parciais (`splits_metric`) e voltas; sem elas, a seção some |
   | 200 das zonas | zonas de FC; sem zona `heartrate`, o gráfico some |
   | 401 da API v3 | pede um token curto novo uma vez e repete uma vez; o segundo 401 dá "indisponível" |
   | 402 ou 403 das zonas (recurso pago do Strava) | o gráfico de zonas some, sem erro |
   | 404 | "Atividade não encontrada no Strava" |
   | 429, 5xx, rede, 30 s | "Detalhes indisponíveis agora" com [ Tentar de novo ] |
   | `providerNotConnected` ao pedir o token curto | "Detalhes indisponíveis agora" com o atalho "Reconectar Strava" (W1); a sessão do RunMind não muda |

   Em todos os casos as métricas da lista continuam na tela.
5. **O token curto** vive só em memória. Nunca vai para disco, log ou Sentry. O `ErrorReporter` recebe o erro sem o cabeçalho de autorização.

## Lista em memória

A lista da sessão é recarregada a partir da página 1:
- quando a tela Treino abre e a última carga tem mais de 15 minutos;
- quando o corredor puxa para atualizar, em qualquer aba;
- quando a U6 avisa mudança no Strava.

Fora desses casos, as abas usam a lista em memória.

## Máquinas de estados

| Tela | Estados |
|---|---|
| Lista (compartilhada) | `carregando` → `pronta(itens, temMais)` / `semStrava` / `falhou`; `pronta` + `carregandoMais` / `erroNaPágina` |
| Detalhe | `resumo` (da lista) + `detalhe`: `carregando` → `pronto` / `indisponível` |

```mermaid
stateDiagram-v2
  [*] --> Carregando
  Carregando --> Pronta: 200
  Carregando --> SemStrava: providerNotConnected ou IntegrationStatus false
  Carregando --> Falhou: outro erro
  Pronta --> CarregandoMais: perto do fim e temMais
  CarregandoMais --> Pronta: 200
  CarregandoMais --> ErroNaPagina: erro
  ErroNaPagina --> CarregandoMais: Tentar de novo
  Falhou --> Carregando: Tentar de novo
  SemStrava --> Carregando: Strava conectado (changes da U6)
```
<!-- Text fallback: a lista carrega; fica pronta, sem Strava ou com falha; pronta carrega mais páginas perto do fim; uma página com erro mostra Tentar de novo sem perder o que já veio; sem Strava volta a carregar quando a U6 avisa que o Strava foi conectado. -->

## Casos de borda

| Caso | Comportamento |
|---|---|
| Atividades que não são corrida (`isRun` falso) | aparecem no Histórico e na Semana, com o tipo; não entram nos totais do Dashboard |
| Sem atividades | Dashboard com zeros e "Nenhuma corrida ainda"; Histórico vazio |
| Strava conectado agora (U6) | `changes()` faz a lista carregar sozinha |
| Strava desconectado com a tela aberta | o próximo `providerNotConnected` leva ao CTA |
| Fuso ou horário de verão | as datas usam `startDateLocal`, como vêm |
| Fonte em 200% | os cartões crescem; os números do Dashboard quebram em duas linhas |

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC7.1.1 | Fluxos 1 a 3 (dados do `runmid-api`; o detalhe pelo Strava segue o ADR-004) |
| AC7.1.2 | Fluxos 4 e 5 |
| AC7.1.3 | Fluxo 1, passo 2 |
