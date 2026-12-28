# Componentes lógicos — U7 u7-onboarding

Fontes: `construction/u7-onboarding/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 5, 6, 8 e 10; `performance-design.md` e `security-design.md` desta etapa.

A U7 é uma unidade `ui`: não tem servidor nem infraestrutura própria e não acrescenta dependência ao `pubspec.yaml`. Os componentes abaixo ficam em `lib/features/onboarding/`, menos as duas mudanças pequenas em `lib/core/` marcadas.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `TrainingProfileGate` (implementa `ProfileGate`) | 1 GET por sessão, cache por `sub`, falha aberta, 5 s no arranque | `ApiClient` (runmid-api), `Session` | devolve `true`: chat | rota de entrada |
| `OnboardingApi` | `GET` e `POST /api/v1/training/profile` | `ApiClient` | `ApiError` para o controller | a chamada |
| `OnboardingDraft` | rascunho ligado ao `sub`, 30 dias, último vence | `SecureStore` | leitura falha: começa do O0; gravação falha: só perde a retomada | retomada |
| `QuestionValidator` | regras por pergunta, lesão ≤ 500 | — | — (função pura) | "Continuar" |
| `ProfileRequestMapper` | `SaveProfileRequest` igual à web | — | — (função pura, golden) | envio |
| `OnboardingController` (Riverpod `Notifier`) | passo, respostas, envio sem repetição, conexões depois do 200 | os quatro acima, `ProviderReturns`, `IntegrationStatus`, `ErrorReporter` | estado `ErroEnvio` com [ Tentar de novo ] | onboarding |
| Telas O0–O12 | i18n ARB, `Semantics(selected:)`, 200% de fonte, 48 dp | `OnboardingController` | `AsyncValue` de erro, nunca tela em branco | onboarding |
| `SecureStore` (U1, **mudança**) | três métodos do rascunho; `clear()` inclui a chave | `flutter_secure_storage` | igual à U1 | sessão |
| `startup.dart` (U1, **mudança**) | registra o `TrainingProfileGate` no lugar do `ProvisionalProfileGate` | `TrainingProfileGate` | gate falha: `hasProfile = true` | arranque |

## Isolamento

- **Escrita do rascunho:** só o `OnboardingDraft` escreve `runmind_onboarding_draft`; só o `SecureStore.clear()` da U1 apaga em massa.
- **Sem tela de outra unidade:** a U7 navega pelos nomes de rota (`chat`, `onboarding`) e lê a U6 só pela interface `IntegrationStatus` (contrato 8).
- **Sem dado do corredor no `ErrorReporter`:** ele recebe só variantes de `ApiError`, status e `runtimeType`.
- **Funções puras:** `QuestionValidator` e `ProfileRequestMapper` não conhecem Riverpod nem `ApiClient`, para o teste antes ficar simples.

## Recursos compartilhados

- **Armazenamento seguro:** compartilhado com `Session` e `ProviderReturns`, com chave própria.
- **Cliente do `runmid-api`:** o mesmo `ApiClient` da U1; a U7 só passa `timeout:` no arranque.
- **Guarda de rotas:** a U7 muda `RouteGuardState.hasProfile` pelo setter que já existe; não cria outro aviso.

## Cobertura e i18n

- **Testes:** os da lista em `performance-design.md` e `security-design.md`, mais os de widget de frontend-components. A unidade passa em `scripts/check_coverage.sh 60` (NFR5.5).
- **Textos:** todos em `app_pt.arb` e `app_en.arb`, inclusive "Passo {n} de {total}" e o contador "{n} / 500" (NFR6.2).
