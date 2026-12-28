# Requisitos de segurança — U7 u7-onboarding

Fontes: `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec), "Perguntas e conversão", Fluxos 1, 2 e 4; `construction/u7-onboarding/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR2, NFR3 e NFR8; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 10; `construction/u1-esqueleto/nfr-requirements/security-requirements.md` (NFR2.1, NFR2.2, NFR2.6, NFR8.1, que a U7 herda).

A U7 herda da U1 o armazenamento seguro, o cliente HTTP e o filtro do Sentry. Aqui ficam só os requisitos que nascem do onboarding.

## Modelo de ameaças da U7

| Ativo | Ameaça | Requisito |
|---|---|---|
| Histórico de lesões (`injuriesHistory.details`) | Dado de saúde (LGPD) exposto em disco comum, backup, log ou Sentry | NFR3.1, NFR2.7 |
| Rascunho de outra conta no mesmo aparelho | Uma conta vê as respostas de outra | NFR2.8 |
| Corpo do `SaveProfileRequest` | Vai inteiro para log ou relatório de erro | NFR2.7, NFR8.2 |
| Entradas livres (texto da lesão, tempo do teste) | Valor fora do esperado chega ao backend | NFR2.9 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.1 | O rascunho com as respostas (inclusive `injury` e `injuryDetails`) fica só no `SecureStore` da U1 (Keychain/Keystore, fora do backup), nunca em `shared_preferences`, arquivo comum ou cache. Origem: functional-spec, Fluxo 2, passo 3 (lesões são dado sensível). | Teste de unidade do `OnboardingDraft` contra dublês do `SecureStore` e do `Preferences`: nada gravado no `Preferences` |
| NFR2.7 | O texto da lesão e o corpo do `POST /training/profile` nunca vão para log, `ErrorReporter`/Sentry nem breadcrumbs. Na falha do envio, o `ErrorReporter` recebe só a variante do `ApiError` e o status. | Teste que captura os eventos do `ErrorReporter` e o log num envio com falha: nenhum contém o texto de lesão de teste |
| NFR2.8 | O rascunho é ligado ao `sub` do JWT e é apagado depois do 200 do envio, ao sair da conta (junto com a sessão, NFR2.6 da U1) e quando o `sub` atual é outro. | Teste de unidade do `OnboardingDraft`: sucesso, `signOut`, troca de `sub` |
| NFR2.9 | Entradas validadas antes de "Continuar": opções só dos valores da tabela da web; `injuryDetails` aparado e obrigatório quando `injury` = sim; tempo do teste em segundos inteiros > 0 ou o "Ainda não fiz o teste" (0). Limite de tamanho do texto de lesão igual ao da web [assumption: o plano de código confere no `useOnboarding.ts` e no `runmid-api`]. | Testes de unidade da validação por pergunta e golden do `ProfileRequestMapper` (AC3.1.2) |
| NFR2.10 | A falha aberta do `ProfileGate` só escolhe a rota; ela não dá acesso a nada que o servidor não autorize. | Revisão do plano de código; teste do `TrainingProfileGate` (NFR4.6) |
| NFR8.2 | Erros da U7 vão ao `ErrorReporter` da U1 com o filtro de NFR8.1 (só o `sub` como identificador) e sem nenhuma resposta do corredor. | Mesmo teste de NFR2.7 |

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| `ProfileGate` falha aberta (erro → chat) | Igual à web; o pior caso é o corredor cair no chat sem perfil, sem expor dado | Se o chat passar a depender do perfil para funcionar |
