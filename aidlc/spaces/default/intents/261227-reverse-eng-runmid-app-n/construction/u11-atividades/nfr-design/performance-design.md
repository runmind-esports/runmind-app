# Desenho de desempenho e de resiliência — U11 u11-atividades

Fontes: `construction/u11-atividades/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md`; `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec), fluxos 1 a 5 e "Lista em memória"; `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6 e "Erros, tempos limite e repetição"; o código do `runmind-app-flutter` (`lib/core/network`, `lib/core/session`) e do `runmid-api` (`internal/strava/adapters/dto.go`), conferidos em 27/dez/2026.

## Lista em memória (NFR9.2, NFR9.3, NFR9.4)

O `ActivitiesRepository` é um provider do Riverpod que vive enquanto a sessão vive e guarda um único estado:

| Campo | Para quê |
|---|---|
| `items` | atividades em ordem decrescente de `startDateLocal`, sem repetir `id` |
| `nextPage`, `hasMore` | `hasMore` fica falso quando `count < perPage` |
| `loadedAt` | hora da última carga da página 1, lida do relógio injetado |
| `inFlight` | o `Future` da página em curso, ou nada |

```
loadMore():
  se inFlight existe -> devolve o mesmo Future (pedido repetido não sai)
  se !hasMore -> nada
  inFlight = api.list(nextPage, 30); ao terminar, inFlight = nada
ensureCoverage(desde, teto):   # teto 10 no Dashboard, 5 por toque na Semana
  repete loadMore() até a data mais antiga < desde, ou !hasMore, ou teto
```

- **Um pedido por vez:** `loadFirst`, `loadMore` e `ensureCoverage` passam pelo mesmo `inFlight`. Três `loadMore` seguidos dão 1 chamada.
- **Recarga:** a página 1 só é pedida de novo em três casos: a tela Treino abre com `loadedAt` há mais de 15 min, o corredor puxa para atualizar, ou `IntegrationStatus.changes()` avisa mudança no Strava. A recarga troca a lista inteira quando chega; enquanto não chega, a lista antiga fica na tela.
- **Trocar de aba:** as três abas leem o mesmo provider; nenhuma aba pede rede ao aparecer.
- **Fim da sessão:** o provider observa a `Session`; em `ended`, ele é descartado e a lista some da memória.

## Histórico com 500 itens (NFR9.1)

- `ListView.builder` com `itemExtent` fixo para a `ActivityRow` (altura do DesignSystem vezes o `textScaler`), para o Flutter não medir linha por linha.
- `cacheExtent` padrão do Flutter (uma margem pequena além da tela), sem `addAutomaticKeepAlives` nas linhas.
- A linha recebe só o `Activity` já formatado pelo `TrainingStats`; a formatação de data e de pace sai do `build`.
- O pedido da próxima página dispara no `itemBuilder` quando o índice chega a `items.length - 5`, chamando `loadMore()` (que ignora repetição).
- **Medição:** rolagem dos 500 itens no sabor `prod` em modo profile, num Android intermediário, com o DevTools. A meta de no máximo 5% dos quadros acima de 16 ms é uma hipótese: a medição no checkpoint da U11 confirma o valor ou o ajusta, e o número medido fica registrado ali (revisão R-03).

## Detalhe da atividade (NFR9.5)

```
abrir trainingActivity/:id
  quadro 1: ActivitySummary com o Activity da lista em memória
  depois:   token = StravaDetailClient.token()        # memória, ou GET /strava/access-token
            Future.wait([detail(id, token), zones(id, token)])
```

- O resumo vem do `ActivitiesRepository` pelo `id`, sem rede.
- **Token em memória:** a resposta de `/strava/access-token` é `{accessToken, athleteId, expiresAt, isExpired}`. O `StravaDetailClient` guarda o token até 60 s antes de `expiresAt` e o reusa entre detalhes; assim, abrir vários detalhes não pede um token por tela. `isExpired: true` é tratado como um 401 da API v3 [assumption].
- Detalhe e zonas começam juntos; cada um preenche a sua seção quando chega, sem esperar o outro.

## Tempos limite e repetição (NFR4.1, NFR4.3)

| Chamada | Tempo limite | Repetição automática |
|---|---|---|
| `GET /strava/activities`, `GET /strava/access-token` | 30 s (NetworkCore da U1) | a da U1 só em 401 comum |
| `GET www.strava.com/api/v3/activities/{id}` e `/zones` | 30 s no total, por um temporizador em volta da chamada no `StravaDetailClient`, como o `call_deadline` da U1 | só em 401: descarta o token, pede um novo uma vez e repete uma vez |

Sem espera crescente e sem circuit breaker: 429, 5xx, rede e tempo esgotado vão direto para "Detalhes indisponíveis agora" com [ Tentar de novo ].

## Variante `providerNotConnected` (NFR4.4)

No interceptador de erro do `ApiClient` da U1, a ordem passa a ser:

1. resposta 401 ou 404 com `code` `STRAVA_NOT_CONNECTED` ou `STRAVA_TOKEN_EXPIRED` → `ApiError.providerNotConnected`, sem renovar e sem repetir;
2. só depois, a regra geral do 401 (renovação única da U1).

O teste dos 10 × 401 da U1 continua no `api_client_test.dart` e precisa continuar verde.

## Estados sem beco (NFR4.2)

| Estado | Saída |
|---|---|
| Primeira página falhou | `ErrorState` com [ Tentar de novo ] → `loadFirst()` |
| Página seguinte falhou | itens ficam; `LoadMoreErrorRow` com [ Tentar de novo ] → `loadMore()` |
| Detalhe indisponível | resumo fica; `DetailUnavailable` com [ Tentar de novo ] |
| Sem Strava | `StravaConnectCta` → rota `settingsIntegrations` |
| Semana além do teto | "Semana ainda não carregada" com [ Carregar ] → `ensureCoverage(desde, 5)` |

Os providers expõem `AsyncValue`; a tela trata carregando, dado e erro, e nunca fica em branco.
