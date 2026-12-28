# Desenho de desempenho e de resiliência — U10 u10-eventos

Fontes: `construction/u10-eventos/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), mais o `reviews/review-01.md` (R-03); `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 3, máquina de estados e casos de borda; `construction/u10-eventos/functional-design/frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6 e "Erros, tempos limite e repetição"; código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/network/api_client.dart` e `call_deadline.dart`.

## Chamada e tempo limite (NFR4.5, NFR4.4)

| Chamada | Tempo limite | Repetição automática | Na falha |
|---|---|---|---|
| `GET /api/v1/events` | 30 s (`ApiClient.defaultTimeout`) | nenhuma | primeira carga: Erro com "Tentar novamente"; atualização: faixa, lista mantida |

`unauthorized` e `upgradeRequired` não mudam o estado da tela: a guarda da U1 leva à L1 ou à M1. Resposta que não decodifica vira `ApiError.invalid(invalid_response)` no `ApiClient` e cai em Erro.

## Estados do `EventsController` (NFR4.5, NFR4.6)

```
EventsController (Notifier, autoDispose)
  state: loading | loaded(list, refreshing, bannerError?) | empty(refreshing, bannerError?) | error(ApiError)
  load():    se busca em curso -> nada; senão loading; GET
  refresh(): se busca em curso -> nada; refreshing = true; GET
    Ok(itens)   -> loaded / empty, bannerError = null
    Err em load -> error
    Err em refresh -> mantém loaded/empty, bannerError = erro
```

- **"Tentar novamente" em Erro** chama `load()`; na faixa, chama `refresh()`.
- **`RefreshIndicator`:** o `onRefresh` devolve o `Future` da busca em curso, então o indicador fica até o fim e um segundo puxão não abre outra.

## Uma busca por vez e cancelamento (NFR4.8)

- **Guarda:** o controller guarda o `Future` em curso (`_inFlight`). `load()` e `refresh()` devolvem o mesmo `Future` se ele existe; a contagem de chamadas fica em 1.
- **Cancelar ao sair:** o `ApiClient` ganha o parâmetro opcional `CancelToken? cancel` em `get` (e nos outros métodos). O `runWithDeadline` passa a aceitar esse token junto do token da sessão: cancelar qualquer um cancela a chamada. O `EventsController` cria um `CancelToken` e registra `ref.onDispose(token.cancel)`.
- **Nada depois de sair:** a chamada cancelada termina como `noConnection`/cancelada; o controller confere `ref.mounted` antes de mudar o estado, então nada aparece numa tela que já saiu.

## Lista e capa (NFR9.2)

- **Primeiro quadro:** o estado inicial é `loading`, montado de forma síncrona no `build()` do controller; a tela desenha o skeleton (`LoadingSkeleton` da U1, 3 cards) antes de a chamada voltar.
- **Desenho sob demanda:** `ListView.builder` com `addAutomaticKeepAlives: false`; o card não tem altura fixa (cresce com a fonte), então não usa `itemExtent`.
- **Capa:** `Image.network(url, cacheWidth: (larguraDoCard * devicePixelRatio).round())`, com `errorBuilder` e `frameBuilder` mostrando o placeholder da marca; só `https` (ver security-design). O cache de imagem é o `imageCache` do Flutter, em memória.
- **Item ilegível (NFR4.7):** `EventsApi.list()` decodifica item por item, dentro de `try`. Item com `eventDate` que não passa em `DateTime.tryParse` é ignorado e reportado só com o `id`. O resto da lista aparece.
- **Data:** `DateFormat.MMMEd(locale)` sobre `eventDate.toLocal()`, montado uma vez por item na conversão, não no `build` do card.

## Arranque e meta numérica (NFR9.1, resposta ao R-03)

A U10 não roda nada no arranque; a lista só carrega quando a rota `events` abre. **Não há meta numérica própria para a U10**: a medição de abertura a frio é a da U1 (NFR9.1), e aqui vale o critério de skeleton no primeiro quadro. A lista vem curta do servidor (só eventos ativos e futuros, sem paginação), então não se mede rolagem como na U8.

## Testes (lógica escrita antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `events_controller_test.dart`: `timeout/noConnection/server(500)/invalid_response na carga → error` | NFR4.5 |
| `events_controller_test.dart`: `refresh com falha em loaded e em empty → mantém e mostra faixa` | NFR4.6 |
| `events_api_test.dart`: `3 itens, 1 com data inválida → 2 itens e 1 relato só com id` | NFR4.7 |
| `events_controller_test.dart`: `load + refresh + refresh durante busca → 1 chamada`; `dispose durante busca → CancelToken cancelado e estado não muda` | NFR4.8 |
| `api_client_cancel_test.dart`: `token do chamador cancela a chamada; token da sessão também` | NFR4.8 |
| `events_screen_test.dart` (widget): `API atrasada 2 s → skeleton no primeiro quadro`; `capa é ResizeImage` | NFR9.2 |
