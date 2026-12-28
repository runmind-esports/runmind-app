# Desenho de segurança — U7 u7-onboarding

Fontes: `construction/u7-onboarding/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), mais o `reviews/review-01.md` (R-01 a R-03); `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec), "Perguntas e conversão" e Fluxos 1, 2 e 4; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 10; código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/storage/secure_key_value.dart`, `secure_store.dart`, `lib/core/observability/error_reporter.dart`, `android/app/src/main/AndroidManifest.xml`; web: `src/features/onboarding/components/TextareaInput.tsx`, `QuestionStep.tsx`, `hooks/useOnboarding.ts`; backend: `runmid-api/internal/training/adapters/dto.go`.

A U7 herda da U1 o armazenamento seguro, o `ApiClient` e o filtro do Sentry (NFR2.1, NFR2.2, NFR2.6, NFR8.1). Abaixo, o que a U7 acrescenta.

## Onde fica cada dado (NFR3.1, NFR2.1)

| Dado | Onde | Proteção |
|---|---|---|
| Rascunho (10 respostas, inclusive `injury` e `injuryDetails`), `sub` e `savedAt` | `SecureStore`, chave nova `runmind_onboarding_draft`, JSON | iOS: Keychain com `KeychainAccessibility.first_unlock_this_device` (o mesmo `FlutterSecureKeyValue` da U1, conferido em `secure_key_value.dart`): o item não migra em backup nem para outro aparelho. Android: Keystore do pacote, com `allowBackup="false"`, `fullBackupContent="false"` e `data_extraction_rules` no manifesto (conferido) |
| Resultado do `ProfileGate` | memória do `TrainingProfileGate` | some ao fechar o app |
| Nada da U7 | `shared_preferences`, arquivo, cache de imagem | proibido |

- **Resposta ao R-02 da revisão:** a frase "fora do backup" vale pela opção `first_unlock_this_device`. Essa opção, porém, não apaga o item ao desinstalar no iOS: o Keychain pode sobreviver à desinstalação. Por isso o rascunho tem duas travas a mais:
  - leva o `sub` e só é lido se o `sub` atual for o mesmo (NFR2.8);
  - leva `savedAt` e é descartado na leitura quando tem mais de **30 dias** [assumption: prazo escolhido aqui; o plano de código pode ajustar].
- **API do `SecureStore`:** três métodos novos, `readOnboardingDraft()`, `writeOnboardingDraft(json)` e `deleteOnboardingDraft()`. Só o `OnboardingDraft` os chama. O `clear()` da U1 passa a apagar também `runmind_onboarding_draft`, antes de a `Session` publicar `ended` (NFR2.6).

## Ciclo de vida do rascunho (NFR2.8)

| Evento | Ação |
|---|---|
| 200 do `POST /training/profile` | `deleteOnboardingDraft()` antes de seguir para as conexões |
| Sair da conta, sessão expirada ou conta excluída | `SecureStore.clear()` da U1, que já inclui a chave nova |
| Entrada no onboarding com `sub` diferente do gravado | o rascunho é apagado e o fluxo começa do O0 |
| Rascunho com mais de 30 dias ou JSON ilegível | apagado na leitura; começa do O0 |

## Validação das entradas (NFR2.9)

Resposta ao R-01 da revisão: o limite do texto de lesão é **500 caracteres**. Na web, o `TextareaInput.tsx` tem `maxLength = 500` por padrão e o `QuestionStep.tsx` não troca esse valor. O `runmid-api` recebe `injuriesHistory` como `json.RawMessage` sem limite (`dto.go`), então os 500 são a única barreira, e o app a repete.

| Entrada | Regra no app | Onde |
|---|---|---|
| Opções de cada pergunta | só os valores da tabela da functional-spec (enum Dart); valor fora vira "sem resposta" | `OnboardingAnswers` (freezed) |
| `injuryDetails` com `injury` = sim | aparado; obrigatório (não vazio); no máximo 500 caracteres, com `TextField(maxLength: 500)` e contador "n / 500" | `QuestionValidator.injuryDetails` |
| `injuryDetails` com `injury` = não | apagado antes do envio | `ProfileRequestMapper` |
| Tempo do teste de 3 km | inteiro em segundos > 0, ou 0 com "Ainda não fiz o teste" | `QuestionValidator.test3km` |
| `weeklyKm` com "corre hoje" = não | apagado (Fluxo 2, passo 2) | `OnboardingController` |

"Continuar" fica desligado enquanto a pergunta não é válida, como o `canProceed` do `useOnboarding.ts`.

## Nada de dado do corredor em log ou Sentry (NFR2.7, NFR8.2, NFR2.2, NFR8.1)

- **Na falha do envio:** o controller chama `ErrorReporter.reportFailure('onboarding.save_failed', erro)`, que leva só o código, a variante do `ApiError` e o status. Hoje o `ErrorReporter` da U1 não tem método de relato (só `start`, `identify` e os filtros, conferido); a API `reportFailure(code, error)`, com `code` restrito a `[a-z0-9_.]` e sem parâmetro de texto livre, é a mesma desenhada na U9 e entra no primeiro plano de código que precisar dela. O `SaveProfileRequest`, o rascunho e as respostas nunca são passados ao `ErrorReporter` nem ao `debugPrint`.
- **Exceções com dado:** o `OnboardingDraft` captura falhas de JSON e de Keychain e repassa só `e.runtimeType`, nunca `e.toString()`, que poderia conter o JSON.
- **Filtro da U1 continua valendo:** o `beforeSend` troca a mensagem da exceção pelo tipo e descreve `DioException` só por tipo, método, status e caminho; o corpo do pedido nunca vai. A U7 não acrescenta breadcrumb.
- **`toString()` dos modelos:** `OnboardingAnswers` e `SaveProfileRequest` sobrescrevem `toString()` para não listar campos (o freezed gera um que lista). Assim, um `print` acidental não mostra a lesão.

## Falha aberta só escolhe a rota (NFR2.10)

O `TrainingProfileGate` devolve `true` em erro, e isso só faz a guarda abrir o chat. Toda chamada do chat continua com o token e a autorização do servidor; o gate não guarda token, não muda permissão e não pula a guarda de sessão da U1.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Lesão em disco comum ou backup | `SecureStore` com `first_unlock_this_device`; backup do Android desligado; nada em `shared_preferences` | NFR3.1, NFR2.1 |
| Rascunho sobrevive à desinstalação no iOS | `sub` + `savedAt` de 30 dias conferidos na leitura | NFR3.1, NFR2.8 |
| Outra conta vê o rascunho | comparação do `sub`; `clear()` inclui a chave | NFR2.8, NFR2.6 |
| Corpo do pedido no Sentry ou log | `ErrorReporter` só com variante e status; `toString()` sem campos; filtro da U1 | NFR2.7, NFR8.2, NFR2.2, NFR8.1 |
| Texto enorme ou valor fora da tabela chega ao backend | enum Dart, aparar, 500 caracteres | NFR2.9 |
| Falha aberta dá acesso indevido | o gate só escolhe a rota; o servidor autoriza | NFR2.10 |

## Testes de segurança (escritos antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `onboarding_draft_test.dart`: `grava só no SecureStore, nada no Preferences` | NFR3.1 |
| `onboarding_draft_test.dart`: `apaga após sucesso`, `apaga com sub diferente`, `apaga com savedAt > 30 dias` | NFR2.8 |
| `secure_store_test.dart`: `clear() apaga runmind_onboarding_draft` | NFR2.6 |
| `question_validator_test.dart`: `lesão vazia/só espaços inválida`, `501 caracteres inválida`, `500 válida`, `tempo 0 só com pular` | NFR2.9 |
| `onboarding_controller_test.dart`: `falha do envio → eventos do ErrorReporter e log sem o texto "joelho-teste-123"` | NFR2.7, NFR8.2 |
| `onboarding_models_test.dart`: `toString() de SaveProfileRequest não contém injuryDetails` | NFR2.7 |
| `profile_request_mapper_test.dart` (golden contra a web) | NFR2.9, AC3.1.2 |

## Nota sobre o R-03 da revisão

O plano de código segue a functional-spec: a barra diz "Passo n de 10" só nas perguntas. O "Passo n de 13" do `frontend-components.md` é um erro do texto de origem; o teste de widget confere "Passo 3 de 10" na terceira pergunta.
