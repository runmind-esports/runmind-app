# Desenho de desempenho e de resiliência — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions); `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 6 e casos de borda; `construction/u9-plano-triagem/functional-design/frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), "Erros, tempos limite e repetição"; código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/network/api_client.dart`, `lib/core/storage/preferences.dart`.

## Chamadas e tempos limite (NFR4.5, NFR4.4)

| Chamada | Tempo limite | Repetição automática | Na falha |
|---|---|---|---|
| `GET /corredor/grupo/semana-atual` | 30 s | nenhuma | `ErrorState` com [ Tentar de novo ] |
| `POST /corredor/grupo/dias/skip` | 30 s | nenhuma | faixa de erro; o dia não muda |
| `POST /corredor/triage` (sensível) | 30 s | nenhuma | texto fica na tela; [ Tentar de novo ] |
| `GET` + `POST /api/v1/training/profile` (reteste) | 30 s cada | nenhuma | tempo digitado fica; [ Tentar de novo ] |
| `GET /corredor/grupo` (depois do reteste) | 30 s | nenhuma | `ErrorState` |

Todas passam pelo `ApiClient` da U1 com `ApiClient.defaultTimeout`. Nenhuma usa repetição com espera; o único repetidor automático do app é o verify da U12 (contract-summary).

## Abrir o Plano sem esperar (NFR9.2, NFR9.1)

```
rota plan abre
  quadro 1: LoadingSkeleton (7 linhas de dia)  + PauseMarker.read(sub)  (síncrono)
  GET semana-atual (1 chamada)
    Ok  -> WeekView.derive(dias, pauseMarker, hoje) -> 7 DayState
    Err -> ErrorState / G3-G4
```

- **Uma chamada ao abrir:** o `PlanController` (Riverpod `AsyncNotifier`) pede só `semana-atual`, que já traz o grupo (nível, distância, status) e os `planoDias`. O `GET /corredor/grupo` só roda depois do reteste.
- **Pausa sem rede:** o `PauseMarker` lê das `Preferences` da U1, que o `shared_preferences` já carregou na memória no arranque; a leitura é síncrona.
- **Estado de cada dia no aparelho:** `WeekView.derive` é uma função pura que recebe os dias, o `PauseMarker` e a data de hoje (injetada por um `Clock`, para teste) e devolve `concluido | pulado | readaptado | pausado | aFazer`, mais `canSkip` e `canReport`. Ordem da regra: concluído → pulado → readaptado → pausado (data ≥ data do relato) → a fazer.
- **Arranque do app:** a U9 não roda nada no arranque (NFR9.1 da U1); o Plano só carrega quando a rota abre.
- **Semana desenhada:** 7 dias numa `Column` dentro de um `CustomScrollView`; não precisa de `ListView.builder` (não há lista longa).
- **Cache:** o `PlanController` guarda a semana em memória enquanto a rota existe e enquanto a sessão é a mesma; volta à rede ao abrir de novo, no "puxar para atualizar" e depois de pular, relatar grave ou refazer o teste.

## Pular um dia (NFR4.6)

- `canSkip` só é verdadeiro para dia futuro, não concluído, não pulado e não pausado; nos outros o botão não é montado.
- Depois do `ConfirmDialog`: 204 → o controller marca o dia como `pulado` na memória na hora e relê `semana-atual` em segundo plano. Falha → `StatusBanner` com [ Tentar de novo ], que repete o mesmo `{semana, diaIndex}`; o dia não muda.
- Botão desligado durante o pedido, então toque duplo não gera dois `skip`.

## Relato de dor (NFR4.7)

- `TriageController` (Riverpod `Notifier` com `autoDispose`) guarda `text` e `status: editing | sending | failed(erro) | sent(resultado)`.
- "Enviar" fica desligado com `status == sending` ou com texto inválido. Só 1 `POST` por toque.
- Falha: `status = failed`, o texto fica no `TextEditingController`; [ Tentar de novo ] reenvia o mesmo texto.
- 201: o campo é limpo e o resultado (G10 ou "Registrado") aparece. Com `restrito`, grava o `PauseMarker` e invalida o `PlanController`, que relê a semana.
- `autoDispose`: ao sair de G8, o controller é descartado e o texto some da memória.

## Reteste de 3 km (NFR4.8)

```
retest3km(segundos)
  GET /training/profile
    Err -> Err (POST não é chamado)
  POST /training/profile com o perfil lido + teste3kmSegundos
    Err -> Err (tempo fica no campo)
    Ok  -> invalida PlanController e lê GET /corredor/grupo
```

O `PlanApi.retest3km` faz isso como a web (`useRetryTeste3km`). Os dois passos ficam dentro de uma só ação; o botão fica desligado durante os dois.

## Sem classificação ou semana vazia (NFR4.9)

| Resposta | Tela |
|---|---|
| `invalid(code: NOT_CLASSIFIED)` (404) | G3/G4 com [ Fazer o onboarding ] (rota `onboarding`) e [ Refazer o teste de 3 km ] |
| `Ok` com `planoDias` vazio | G3/G4 igual |
| Outro `Err` | `ErrorState` com [ Tentar de novo ] |

Nenhuma saída deixa a tela sem ação.

## Testes (lógica escrita antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `plan_controller_test.dart`: `timeout/noConnection/server(500) → ErrorState`, `NOT_CLASSIFIED → G3/G4`, `planoDias vazio → G3/G4` | NFR4.5, NFR4.9 |
| `plan_controller_test.dart`: `skip 204 → pulado na hora + 1 releitura`, `skip falha → dia igual`, `toque duplo → 1 skip` | NFR4.6 |
| `week_view_test.dart`: `ordem da regra`, `canSkip só em futuro`, `pausado a partir da data do relato`, `readaptado vence pausado` | NFR9.2, NFR4.6 |
| `triage_controller_test.dart`: `falha mantém texto`, `toque duplo → 1 POST`, `201 limpa` | NFR4.7 |
| `plan_api_test.dart`: `GET do perfil falha → POST não chamado`, `POST falha → Err` | NFR4.8 |
| `plan_screen_test.dart` (widget): `API atrasada 2 s → esqueleto no primeiro quadro; 1 chamada ao abrir` | NFR9.2 |
