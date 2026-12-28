# Especificação funcional — U7 u7-onboarding

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U7) e `unit-of-work-story-map.md`: a U7 entrega a **US3.1** (`inception/user-stories/stories.md`), AC3.1.1 a AC3.1.6;
- `inception/requirements-analysis/requirements.md`: FR3.1 a FR3.5;
- `inception/contract-design/contract-summary.md`:
  - contrato 5: `ProviderReturns` da U1;
  - contrato 6: `ApiClient`, rotas `onboarding` e `chat`, `SecureStore`;
  - contrato 8: `IntegrationStatus` da U6;
  - contrato 10: `ProfileGate`, interface na U1 e implementação aqui;
- `inception/refined-mockups/mockups.md`: O0 a O12, sempre escuro, com barra de progresso em texto e retomada na primeira pergunta sem resposta [assumption, R-08];
- a web atual:
  - `src/features/onboarding/hooks/useOnboarding.ts`, que tem a ordem das perguntas, a conversão das respostas, o envio e o que acontece depois;
  - `services/onboardingApi.ts` e `types`;
  - `components/AhaMomentScreen.tsx`.

A U7 é uma unidade de tela (`ui`). O backend não muda. O comportamento é o da web, conferido no código em 27/dez/2026.

## Endpoints

| Ação | Endpoint | Detalhes |
|---|---|---|
| Conta tem perfil | `GET /api/v1/training/profile` | 200 = tem; 404 = não tem; outro erro = falha |
| Enviar perfil | `POST /api/v1/training/profile` | corpo abaixo; 200 = salvo |

## Perguntas e conversão (igual a `useOnboarding.ts`)

Ordem: O0 boas-vindas, seguida de 10 perguntas. A barra mostra "Passo n de 10" só nas perguntas:

| # | Chave | Resposta | Vai para o pedido como |
|---|---|---|---|
| 1 | `goal` | objetivo (opção) | `goals: [goal]`; `distanciaObjetivo` = `GOAL_TO_DISTANCIA[goal]` (mesma tabela da web) ou `""` |
| 2 | `fitness` | escala 1 a 5 | `fitnessLevel`: até 2 = `beginner`, 3 = `intermediate`, 4 ou mais = `advanced` |
| 3 | `running` (+ `weeklyKm` quando sim) | sim/não; faixa | `weeklyKmCapacity`: `false` = 0; `upTo5` 2,5; `upTo10` 7,5; `11to20` 15,5; `21to30` 25,5; `over30` 40,0 |
| 4 | `raced` | sim/não | `hasRacedBefore` |
| 5 | `days` | `2days`, `3days`, `4days`, `5plus` | `preferredDays`: `[tuesday, thursday]`, `[monday, wednesday, friday]`, `[monday, tuesday, thursday, saturday]`, `[monday, tuesday, wednesday, thursday, saturday]` |
| 6 | `otherActivities` | várias (opcional) | `otherActivities`: mapa `{<atividade>: true}` |
| 7 | `injury` (+ `injuryDetails`) | sim/não; texto | `injuriesHistory`: `{has: <sim/não>, details?: <texto aparado>}`, como a web |
| 8 | `strength` | sim/não | `includeStrengthTraining` |
| 9 | `integrations` | Strava e/ou Garmin (opcional) | não vai no pedido; é só a intenção de conectar (Fluxo 3) |
| 10 | `teste3km` | tempo em segundos ou "Ainda não fiz o teste" | `teste3kmSegundos`: o tempo quando > 0; senão 0 |

São fixos no pedido: `pace5kSeconds: 0` e `trainingPreference: "any"`. A web não envia `longestRunKm`, `longRunDay` nem `runningExpMonths`, e o app também não envia.

O teste golden compara, para um conjunto de respostas, o JSON do app com o JSON que a função da web produz (AC3.1.2).

## Fluxo 1 — Entrar no onboarding (AC3.1.1, contrato 10)

1. A guarda de rotas da U1 consulta `ProfileGate.hasTrainingProfile()`. A U7 registra a implementação real no lugar da provisória da U1:
   - 200 → `true`, e a guarda leva ao chat;
   - 404 → `false`, e a guarda leva a `onboarding`;
   - outro erro → `true` (falha aberta, como a web).
2. O resultado fica em memória por sessão:
   - é descartado quando a sessão termina ou o `sub` muda, e a próxima consulta busca de novo;
   - depois do envio com sucesso, passa a `true` na hora;
   - a U7 avisa a guarda da U1 (o mesmo aviso de mudança de estado que a guarda já escuta), para ela reavaliar a rota.

## Fluxo 2 — Perguntas

1. **Tema e navegação.** O tema é sempre escuro. Cada pergunta valida a resposta antes de "Continuar". As opcionais (6 e 9) podem seguir vazias. "Voltar" mantém as respostas.
2. **Pergunta 3.** Se a resposta for não, a resposta de `weeklyKm` é apagada.
3. **Rascunho:**
   - as respostas são gravadas no `SecureStore` da U1, ligadas ao `sub`, porque as lesões são dado sensível;
   - ao reabrir, o app vai à primeira pergunta sem resposta, com as anteriores preenchidas;
   - o rascunho é apagado depois do envio com sucesso, ao sair da conta ou quando o `sub` é outro.

## Fluxo 3 — Conectar apps (AC3.1.3)

1. **Só a intenção.** A pergunta 9 mostra Strava e Garmin. A Saúde saiu da v1 pelo ADR-007, embora a AC3.1.3 a cite. Escolher um provedor só registra a intenção e não abre nada, como na web.
2. **Provedor do login.** Se o corredor entrou com Strava ou Garmin, esse provedor aparece como **Conectado** e marcado, pelo `IntegrationStatus` da U6, que confirma no servidor.
3. **Depois do envio com sucesso** (Fluxo 4), para cada provedor escolhido e ainda não conectado, um de cada vez, como a web:
   - o app abre a conexão pela U6 (`register(<provedor>, connect)` no `ProviderReturns`);
   - o retorno é tratado pela U6, e o onboarding segue para o fim (Fluxo 4, passo 3) qualquer que seja o resultado. Uma falha na conexão não desfaz o perfil;
   - os demais ficam para a aba Integrações.

## Fluxo 4 — Enviar e terminar (AC3.1.4, AC3.1.5, AC3.1.6)

1. **Envio.** Na pergunta 10, "Continuar" envia `POST /training/profile` com o pedido (30 s).
2. **Falha** (rede, 5xx, 4xx, 30 s): O10c com a faixa de erro e [ Tentar de novo ]. Todas as respostas continuam no rascunho (AC3.1.5).
3. **200:** apaga o rascunho, marca o perfil (Fluxo 1, passo 2) e faz as conexões escolhidas (Fluxo 3, passo 3). Depois:
   - **com o tempo do teste** (`teste3kmSegundos` > 0): mostra a tela de revelação (O11/O12), com a mesma animação e os marcos PERFIL, NÍVEL, PLANO e SEMANA 1 da web. O botão "Ir para o chat" leva à rota `chat`, onde o coach apresenta a Semana 1 (C2) (AC3.1.6);
   - **sem o tempo** (pulou o teste): vai direto ao chat, sem a revelação, como a web. Não há plano até o teste. O aviso "Complete o teste de 3 km" aparece depois no Plano (U9) (AC3.1.4).

A Semana 1 não vem na resposta do `POST`. Ela chega pelo chat (U8) e pelo Plano (U9), que leem o plano no servidor.

## Máquina de estados

```mermaid
stateDiagram-v2
  [*] --> Perguntas: sem perfil (404)
  Perguntas --> Perguntas: responder ou voltar (rascunho gravado)
  Perguntas --> Enviando: Continuar na pergunta 10
  Enviando --> ErroEnvio: falha ou 30 s
  ErroEnvio --> Enviando: Tentar de novo
  Enviando --> Conectando: 200 e provedor escolhido sem conexao
  Conectando --> Fim: retorno da U6 (qualquer resultado)
  Enviando --> Fim: 200 e nada a conectar
  Fim --> Revelacao: com teste de 3 km
  Fim --> Chat: sem teste de 3 km
  Revelacao --> Chat: Ir para o chat
```
<!-- Text fallback: sem perfil o corredor responde as 10 perguntas com rascunho gravado; ao enviar, falha mostra erro com Tentar de novo; 200 conecta os provedores escolhidos um de cada vez e segue; com teste de 3 km mostra a revelação e depois o chat; sem teste vai direto ao chat. -->

## Casos de borda

| Caso | Comportamento |
|---|---|
| App fechado no meio | reabre na primeira pergunta sem resposta |
| App fechado durante a conexão depois do envio | o perfil já está salvo; a guarda leva ao chat e a conexão fica para Integrações |
| Outra conta no mesmo aparelho | o rascunho anterior é apagado |
| Já tem perfil e abre `onboarding` | a guarda leva ao chat |
| Fonte em 200% | as opções quebram em linhas; "Continuar" visível |

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC3.1.1 | Fluxos 1 e 2 |
| AC3.1.2 | Perguntas e conversão (golden) |
| AC3.1.3 | Fluxo 3 (Saúde fora pelo ADR-007) |
| AC3.1.4 | Fluxo 4, passo 3 (sem o tempo, direto ao chat) |
| AC3.1.5 | Fluxo 4, passo 2 |
| AC3.1.6 | Fluxo 4, passo 3 (com o tempo, revelação e chat) |
