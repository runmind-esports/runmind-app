# Componentes de tela — U7 u7-onboarding

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: O0 a O12;
- contratos 6, 8 e 10 de `inception/contract-design/contract-summary.md`.

## Hierarquia

```
OnboardingScreen                    (rota onboarding; sempre tema escuro)
  ProgressBar                       ("Passo n de 13")
  WelcomeStep (O0)
  QuestionStep                      (OptionButton, ChipSelect, ScaleInput, TimeInput, YesNoInput, TextareaInput)
  ConnectAppsStep                   (IntegrationCard x2 da U6)
  Test3kmStep                       (TimeInput + "Ainda não fiz o teste")
  CreatingPlanStep / SendErrorBanner (O10c)
  WeekOneStep (O12)                 ("Ir para o chat")
```

## Componentes

| Componente | Entradas | O que faz |
|---|---|---|
| `OnboardingController` | `OnboardingDraft`, `OnboardingApi`, `IntegrationStatus` | passo atual, validação, voltar e continuar, retomada na primeira pergunta sem resposta, envio com 30 s, Tentar de novo |
| `OnboardingDraft` | `SecureStore` (U1), `Session` | grava as respostas por `sub`; apaga depois do sucesso, ao sair e quando o `sub` muda |
| `ProfileRequestMapper` | respostas | monta o `SaveProfileRequest` igual à web; testado com golden |
| `OnboardingApi` | `ApiClient` | `hasProfile()` (200/404/erro) e `saveProfile(request)` |
| `TrainingProfileGate` (contrato 10) | `OnboardingApi` | `hasTrainingProfile()` com falha aberta; resultado em memória por sessão; registrado no lugar do provisório da U1 |

## Chaves de teste (`Key`)

`onboarding_progress`, `onboarding_next`, `onboarding_back`, `onboarding_option_<v>`, `onboarding_skip_3km`, `onboarding_retry`, `onboarding_go_chat`.

## Acessibilidade

- A barra de progresso é dita em texto. As opções leem o rótulo e se estão selecionadas.
- Alvos de 48 dp e contraste de 4,5:1 no tema escuro.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - `ProfileRequestMapper` golden: as mesmas respostas da web dão o mesmo JSON;
  - `OnboardingDraft`: retomada na primeira sem resposta, apagar por `sub`;
  - `TrainingProfileGate`: 200, 404 e falha aberta;
  - pular o 3 km → `teste3kmSegundos` 0;
  - falha → respostas mantidas.
- **Telas, com teste depois:**
  - O0;
  - pergunta com opções;
  - Conectar apps com o provedor do login conectado;
  - O10c com Tentar de novo;
  - O12 com "Ir para o chat".
