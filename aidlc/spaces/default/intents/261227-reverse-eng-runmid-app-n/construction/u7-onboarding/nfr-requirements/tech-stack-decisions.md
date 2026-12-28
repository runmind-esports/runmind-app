# Decisões de tecnologia — U7 u7-onboarding

Fontes: `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec); `construction/u7-onboarding/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md` (pilha da U1); `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026; `team.md` (Testing Posture e Code Style).

## Bibliotecas

A U7 não acrescenta dependência. Usa a pilha da U1 que já está no `pubspec.yaml`.

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Estado | Riverpod (`OnboardingController`, `TrainingProfileGate`) | — | Pilha da U1 |
| Rascunho | `flutter_secure_storage` pelo `SecureStore` da U1 | `shared_preferences` | Lesões são dado sensível (NFR3.1) |
| Modelo do pedido | freezed + json_serializable (`SaveProfileRequest`) | `Map` montado à mão | O golden contra a web compara JSON gerado de forma estável (AC3.1.2) |
| Animação da revelação (O11/O12) | Animações do próprio Flutter (`AnimationController`) | `lottie`; `rive` | Os marcos PERFIL, NÍVEL, PLANO e SEMANA 1 são texto e barra; não justificam dependência nova |
| Conexão de provedores | `ProviderReturns` (U1) e `IntegrationStatus` (U6) | chamar Strava/Garmin direto | Contratos 5 e 8; a U7 não importa a U6 |

## Plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.2 | Sem API de plataforma nova: vale o mínimo da U1 (iOS 15, Android 9, NFR1.1). | `pubspec.yaml` sem dependência nova na revisão do plano de código |
| NFR5.4 | Teste antes (RED → GREEN) para `ProfileRequestMapper` (golden contra a web), `OnboardingDraft`, `TrainingProfileGate`, validação por pergunta e `OnboardingController` (envio, falha, pular o 3 km → 0). Telas O0, pergunta com opções, Conectar apps, O10c e O12 com testes de widget depois. | Ordem dos commits `test(...) (RED)` → `feat(...) (GREEN)`; lista de testes de frontend-components presente |
| NFR5.5 | A unidade mantém a cobertura de linhas do app em 60% ou mais e `flutter analyze` sem erros. | `scripts/check_coverage.sh 60` no comando de verificação da unidade |
| NFR6.2 | Todos os textos de O0 a O12 (perguntas, opções, "Passo n de 10", erros, botões) estão em `app_pt.arb` e `app_en.arb`; nenhuma string de interface fixa no código. | Teste de widget que abre cada passo em EN e procura texto em português |
| NFR10.2 | Cada opção lê o rótulo e se está selecionada (`Semantics(selected:)`); a seleção também muda ícone/borda, nunca só a cor. A barra de progresso é dita em texto ("Passo 3 de 10"). Fonte em 200%: as opções quebram em linhas e "Continuar" fica visível. Alvos de 48 dp e contraste 4,5:1 no tema escuro. | Teste de widget com `textScaler` 2.0 e checagem de `Semantics`; `meetsGuideline(androidTapTargetGuideline)` e `textContrastGuideline` |

Nota: `frontend-components.md` escreve "Passo n de 13" na hierarquia, e a functional-spec diz "Passo n de 10" só nas perguntas. Vale a functional-spec.
