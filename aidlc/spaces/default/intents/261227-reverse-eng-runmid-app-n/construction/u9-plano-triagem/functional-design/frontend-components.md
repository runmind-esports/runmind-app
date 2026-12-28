# Componentes de tela — U9 u9-plano-triagem

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: G1 a G12;
- contrato 6 de `inception/contract-design/contract-summary.md`.

## Hierarquia

```
PlanScreen                         (rota plan)
  GroupHeader (G6)                 (nível, distância, status, link "Refazer o teste de 3 km")
  WeekView
    DayRow x7                      (estado: a fazer, concluído, pulado, readaptado, pausado)
  NotClassifiedView (G3/G4)
  Retest3kmSheet                   (tempo mm:ss + Enviar)
DaySheet (G7)                      (detalhe; readaptado com riscado; botões Pular e "Senti dor / lesão")
PainReportSheet (G8)               (aviso clínico fixo + texto + Enviar + Tentar de novo)
PainReportResult (G10)             (grave: ícone + texto; não grave: registrado)
```

## Componentes

| Componente | Entradas | O que faz |
|---|---|---|
| `PlanController` | `PlanApi`, `PauseMarker` | carrega a semana atual; deriva o estado de cada dia; aplica a pausa guardada; pula com confirmação |
| `PlanApi` | `ApiClient` | `currentWeek()`, `skip(semana, diaIndex)`, `retest3km(segundos)` (lê e reenvia o perfil) |
| `TriageController` | `TriageApi`, `PauseMarker` | guarda o texto só em memória; envia; limpa no 201; marca a pausa com `restrito`; mantém o texto em falha |
| `TriageApi` | `ApiClient` | `report(sinal)` → `{status}` |
| `PauseMarker` | `Preferences` (U1) | grava, lê e apaga `{semana, data}`; apaga ao fim da sessão e quando a semana muda ou é readaptada |

O `ApiClient` e o `ErrorReporter` da U1 já descartam corpo de requisição em erros. Para a triagem, o `TriageApi` marca a chamada como sensível e nenhum log local inclui o `sinal` (ADR-006).

## Chaves de teste (`Key`)

`plan_week`, `plan_day_<i>`, `plan_skip_<i>`, `plan_retest`, `day_pain`, `pain_text`, `pain_send`, `pain_retry`, `pain_result_grave`, `day_paused_<i>`.

## Acessibilidade

- O estado de cada dia é dito em texto ("pausado", "pulado", "readaptado"). O pausado tem ícone e texto, nunca só cor (mockups, G10).
- O riscado do readaptado é lido como "planejado: … ajustado para: …".

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - estado dos dias a partir do `DiaTreinoResponse`;
  - pular só em dia futuro;
  - `PauseMarker`: grava com `restrito`, some na outra semana, some com readaptação, some ao sair;
  - `TriageController`: limpa o texto no 201, mantém na falha e nunca passa o texto ao `ErrorReporter`;
  - `retest3km`: reenvia o perfil com o novo tempo.
- **Telas, com teste depois:**
  - G6 com a semana;
  - G7 readaptado com riscado;
  - G8 com o aviso fixo e Tentar de novo;
  - G10 com ícone e texto;
  - dia pausado ao reabrir.
