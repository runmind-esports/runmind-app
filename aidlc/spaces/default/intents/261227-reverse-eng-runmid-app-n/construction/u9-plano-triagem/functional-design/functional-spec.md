# Especificação funcional — U9 u9-plano-triagem

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U9) e `unit-of-work-story-map.md`: a U9 entrega a **US6.1** (`inception/user-stories/stories.md`), AC6.1.1 a AC6.1.5;
- `inception/requirements-analysis/requirements.md`: FR6.1 a FR6.5;
- `inception/contract-design/contract-summary.md`: contrato 6 (`ApiClient`, rota `plan`, `Preferences`/`SecureStore` da U1);
- `inception/domain-design/decisions.md`: ADR-006, o texto do relato nunca vai para log, Sentry nem aparelho;
- `inception/refined-mockups/mockups.md`: G1 a G12, sem mudança de layout;
- resposta Q1 de `functional-design-questions.md`;
- o código atual:
  - `runmid-api/internal/groupmanagement/adapters` e `internal/clinicaltriage/adapters`;
  - a web: `src/features/my-group`, com `MyGroupScreen`, `WeekDayList` e `useRetryTeste3km`, e `src/features/triage`.

A U9 é uma unidade de tela (`ui`). O backend não muda (C-T1).

## Endpoints usados (conferidos no código em 27/dez/2026)

| Ação | Endpoint | Pedido | Resposta |
|---|---|---|---|
| Meu grupo | `GET /api/v1/corredor/grupo` | — | `{grupo: {id, nivel, distancia, status, planoBase, planoDias[]}, origem, classificadoEm}`; 404 `NOT_CLASSIFIED` |
| Semana atual | `GET /api/v1/corredor/grupo/semana-atual` | — | mesmo formato, com a semana atual em `planoDias` |
| Pular dia | `POST /api/v1/corredor/grupo/dias/skip` | `{semana ≥ 1, diaIndex 0–6}` | 204 |
| Relato de dor | `POST /api/v1/corredor/triage` | `{sinal}` | 201 `{id, status, criadoEm, …}`; `status: restrito` = grave |
| Refazer o teste de 3 km | `GET` do perfil e `POST` do perfil do onboarding, como a web faz em `useRetryTeste3km` | o perfil atual com o novo `teste3kmSegundos` | a classificação nova vem no próximo `GET /corredor/grupo` |

Cada dia (`DiaTreinoResponse`) traz:
- o treino: `tipo`, `titulo`, `descricao`, `km` e `data`;
- o estado: `concluido` e `pulado`;
- a readaptação: `ajustadoMotivo` e `planejadoTipo`, `planejadoTitulo`, `planejadoDescricao` e `planejadoKm`.

## Fluxo 1 — Abrir Plano de treino (AC6.1.1)

1. A rota `plan` abre e pede `semana-atual`. Enquanto espera, mostra esqueleto.
2. **Com grupo:**
   - G6 mostra o nível, a distância e o status do grupo;
   - logo abaixo vem a semana, com os 7 dias em ordem;
   - cada dia mostra o tipo, o título, os km e um destes estados: concluído, pulado, readaptado, pausado ou a fazer.
3. **Sem classificação** (404 `NOT_CLASSIFIED`) ou semana sem dias: G3/G4, que leva ao onboarding (U7) ou ao teste de 3 km (Fluxo 3).
4. **Erro:** `ErrorState` com [ Tentar de novo ].

## Fluxo 2 — Pular um dia (AC6.1.2)

1. **Disponível só em dias futuros** que não estão concluídos, pulados nem pausados.
2. Um `ConfirmDialog` pergunta "Pular o treino de <dia>?".
3. **Confirmado:** chama `skip` com `{semana, diaIndex}`.
   - 204: o dia fica **pulado** na hora, e a semana é relida.
   - Falha: faixa de erro com [ Tentar de novo ], e o dia não muda.

## Fluxo 3 — Refazer o teste de 3 km (AC6.1.2)

1. Em G6 (link "Refazer o teste de 3 km") ou em G3/G4, o corredor informa o tempo em minutos e segundos, entre 6 e 40 minutos.
2. O app lê o perfil atual e o reenvia com o novo `teste3kmSegundos`, igual à web.
3. **Sucesso:** relê o grupo. A semana nova entra no plano, e a classificação pode ter mudado.
4. **Falha:** o tempo digitado fica no campo, com [ Tentar de novo ].

## Fluxo 4 — Dia readaptado (AC6.1.3)

Quando `ajustadoMotivo` vem preenchido, ao abrir o dia (G7) aparecem três coisas:
- o **planejado riscado**, com `planejadoTipo`, `planejadoTitulo` e `planejadoKm`;
- o **ajustado**, com `tipo`, `titulo` e `km`;
- o **motivo**, `ajustadoMotivo`.

O riscado também é dito para o leitor de tela ("planejado: …, ajustado para: …").

## Fluxo 5 — Relatar dor (AC6.1.4, ADR-006)

1. **Abrir.** No dia, o corredor toca em "Senti dor / lesão", e abre G8 com:
   - o aviso fixo "A Runmind não presta atendimento clínico; isso não substitui avaliação médica.";
   - o campo de texto livre, com 1 a 2.000 caracteres.
2. **Enviar.** O app chama `POST /corredor/triage` com `{sinal}`.
3. **201.** O campo é limpo, e o texto sai da memória.
   - Com `status: restrito`: G10, com ícone de alerta e o texto "Seu treino foi pausado até o responsável técnico revisar esse sinal." mais o aviso clínico. O app registra a pausa (Fluxo 6).
   - Outro status: "Registrado — o responsável técnico vai revisar.", mais o aviso clínico.
4. **Falha** (sem rede, 5xx ou 30 s): o texto fica na tela, com [ Tentar de novo ] (G8). Nada é repetido sozinho.
5. **O texto do relato nunca é gravado:** não vai para disco, preferências, log, `ErrorReporter`/Sentry nem breadcrumbs (ADR-006). O erro vai para o `ErrorReporter` sem o corpo.

## Fluxo 6 — Dia pausado ao voltar (AC6.1.5, resposta Q1)

1. **O que fica guardado.** Num 201 com `status: restrito`, o app guarda nas `Preferences` da U1 só `{semana, data do relato}`. Não guarda texto, id do caso nem status além desse fato.
2. **Como aparece.** Ao abrir o Plano, enquanto o valor guardado é da semana exibida, os dias a partir da data do relato que não estão concluídos aparecem **pausados**, com ícone de pausa e o texto "Treino pausado — o responsável técnico vai revisar". Os botões de pular e de relatar ficam ocultos nesses dias.
3. **Quando o valor some:**
   - a semana exibida passa a ser outra;
   - a semana relida traz algum dia com `ajustadoMotivo` a partir da data do relato, porque o servidor readaptou;
   - o corredor sai da conta (o valor é apagado junto com a sessão).
4. **Em outro aparelho** a pausa não aparece. É um limite aceito na Q1, porque o backend não muda.

## Máquina de estados do dia

```mermaid
stateDiagram-v2
  [*] --> AFazer
  AFazer --> Pulado: pular confirmado e 204
  AFazer --> Concluido: servidor marca concluido
  AFazer --> Readaptado: servidor traz ajustadoMotivo
  AFazer --> Pausado: relato grave (restrito) nesta semana
  Pausado --> Readaptado: servidor readapta a semana
  Pausado --> [*]: semana seguinte
```
<!-- Text fallback: um dia começa a fazer; vira pulado quando o corredor pula; concluído quando o servidor marca; readaptado quando o servidor traz motivo; pausado depois de um relato grave na mesma semana, até o servidor readaptar ou a semana acabar. -->

## Casos de borda

| Caso | Comportamento |
|---|---|
| Pular um dia passado ou de hoje | o botão não aparece |
| Dois relatos na mesma semana | vale a data mais antiga com `restrito` |
| Relato grave e depois refazer o teste | a pausa continua até a regra do Fluxo 6, passo 3 |
| Texto vazio ou só espaços | "Enviar" desativado |
| App fechado com o texto digitado | o texto se perde de propósito (ADR-006) |
| Fonte em 200% | os dias crescem na altura; o estado é dito em texto |

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC6.1.1 | Fluxo 1 |
| AC6.1.2 | Fluxos 2 e 3 |
| AC6.1.3 | Fluxo 4 |
| AC6.1.4 | Fluxo 5 |
| AC6.1.5 | Fluxo 6 |
