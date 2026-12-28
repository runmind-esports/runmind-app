# Requisitos de segurança e de declaração de dados — U14 u14-publicacao-lojas

Fontes: `inception/units-generation/unit-of-work.md` (unit-of-work), seção "### U14"; `inception/requirements-analysis/requirements.md` (requirements), FR12.1, FR12.4, NFR2, NFR3, NFR6, NFR10, C-R2 e C-R4; `inception/domain-design/decisions.md`, ADR-007 (Saúde fora da v1) e ADR-008 (sem usuários do Capacitor); `construction/u1-esqueleto/nfr-requirements/security-requirements.md`, NFR2.4, que deixa a busca no binário para a U14; `team.md` (Deployment e Testing Posture); o código do `runmind-app-flutter`, conferido em 27/dez/2026: `Makefile`, `scripts/check_secrets.sh`, `scripts/version_gate.sh`, `android/app/build.gradle.kts` e a ausência de `ios/Runner/PrivacyInfo.xcprivacy`.

A U14 não tem Design Funcional. Ela é o que vai junto com o binário de produção (`com.br.runmind.app`) nas duas lojas. A promoção do rollout fica para a fase de Operação [Q7 de Units Generation]; os critérios estão em `tech-stack-decisions.md`.

## Modelo de ameaças da U14

| Ativo | Ameaça | Requisito |
|---|---|---|
| Segredos (`client_secret`, chaves privadas, contas de serviço, chaves de loja, token do Sentry) | Ir dentro do APK/AAB/IPA para as lojas | NFR2.23, NFR2.24, NFR2.25 |
| Chave de upload do Android e certificados da Apple | Vazamento pelo git ou perda da chave | NFR2.26 |
| Confiança do revisor e do corredor | Declaração de dados errada ou incompleta nas lojas | NFR3.1, NFR3.2, NFR3.3, NFR3.4 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.23 | Antes de cada envio, um script novo (`scripts/scan_binary.sh`) abre o AAB/APK e o IPA de produção e procura segredos: `client_secret` com valor, `BEGIN ... PRIVATE KEY`, `"type": "service_account"`, chaves de API do RevenueCat (`appl_`, `goog_`), chaves secretas do Stripe (`sk_live_`, `rk_live_`) e os valores dos segredos reais de uma lista local fora do git. Achou algo, o envio para. O `check_secrets.sh` de hoje só olha arquivos versionados, não o binário. | Rodar o script num binário de teste com um segredo falso plantado (tem que falhar) e no binário limpo (tem que passar); a saída fica no checklist do envio |
| NFR2.24 | O `env/prod.json` usado em `--dart-define-from-file` só tem valores públicos: URLs, DSN do Sentry e client ID do Strava. Tudo que vai por `--dart-define` fica legível no binário, então nada secreto entra ali. | Revisão das chaves de `env/prod.example.json`; NFR2.23 |
| NFR2.25 | O binário não tem o SDK do RevenueCat nem do Firebase Crashlytics. Como não há usuários do Capacitor (ADR-008), o desligamento do RevenueCat (FR12.4) não precisa checar assinantes. | `make crashlytics-gate`; busca por `purchases_flutter` e `RevenueCat` no `pubspec.lock` e no binário dentro do `scan_binary.sh` |
| NFR2.26 | Assinatura: a chave de upload do Android entra pelas variáveis `KEYSTORE_PATH`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` e `KEY_PASSWORD` (como já está no `build.gradle.kts`), com Play App Signing ligado no console. Certificados e perfis da Apple ficam no Keychain do mantenedor. Nenhum `.jks`, `.keystore`, `.p12`, `.mobileprovision` ou `.p8` entra no git. A chave de upload tem uma cópia no Secret Manager do Google Cloud (C-T3) [assumption]. | `git ls-files` sem essas extensões, checado por uma regra nova no `check_secrets.sh`; Play App Signing visto no console |
| NFR2.27 | O token de autenticação do Sentry, usado para enviar os símbolos de depuração, fica só na variável de ambiente `SENTRY_AUTH_TOKEN` da máquina do mantenedor, nunca no `pubspec.yaml`, em `sentry.properties` versionado ou no binário. | `make secrets`; NFR2.23 |
| NFR3.1 | `ios/Runner/PrivacyInfo.xcprivacy` (que ainda não existe) declara: `NSPrivacyTracking` falso, nenhum domínio de rastreamento, os tipos de dados coletados e os motivos das APIs de uso restrito do próprio app (por exemplo `UserDefaults`, por causa do `shared_preferences`). Os SDKs trazem os próprios manifestos; o relatório de privacidade do arquivo do Xcode precisa cobrir todos eles. | "Generate Privacy Report" no arquivo do Xcode, guardado no checklist do envio; nenhum aviso de manifesto faltando no envio ao App Store Connect |
| NFR3.2 | Os tipos de dados declarados no `PrivacyInfo.xcprivacy`, nos rótulos de privacidade da App Store e no Data Safety do Play são os mesmos: identificador do usuário, nome e e-mail do login, conteúdo do chat e imagens anexadas, perfil de treino com lesões e relato de dor (informação de saúde enviada pelo corredor), atividades do Strava (condicionamento físico), histórico de compras e dados de crash do Sentry [assumption: a lista é conferida contra o binário final]. Nada é usado para rastreamento nem vendido. O Data Safety leva o link de exclusão `https://runmind.com.br/exclusao-de-dados`. | Tabela única de dados em `store/data-declarations.md`, revisada contra o `pubspec.lock` e o relatório de NFR3.1 antes do envio |
| NFR3.3 | O binário não pede nenhuma permissão de Saúde: sem a capacidade HealthKit, sem `NSHealthShareUsageDescription`, sem permissões `android.permission.health.*`, sem `READ_HEALTH_DATA_IN_BACKGROUND` e sem `FOREGROUND_SERVICE_HEALTH` (NFR3, ADR-007). | Leitura do `AndroidManifest.xml` mesclado do build de release e dos entitlements e `Info.plist` do IPA, dentro do `scan_binary.sh` |
| NFR3.4 | As notas de revisão dizem: sem ATT e sem rastreamento; login só social, com Sign in with Apple no iOS; sem HealthKit nem Health Connect; compras pela loja, validadas no servidor; exclusão de conta em Configurações > Conta. Levam uma conta de teste que o revisor consiga usar [assumption: conta Google de teste com plano Pro liberado]. | Texto em `store/review-notes.md`, revisado antes de cada envio |
| NFR3.5 | A política de privacidade em `https://runmind.com.br/privacidade` (U5) está no ar e é a mesma URL nas duas lojas e na aba Conta, antes do primeiro envio. | Abrir a URL e conferir que a lista de dados não cita dados de Saúde do aparelho (U5) |

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| Busca de segredo por padrão de texto pode não achar um segredo com formato novo | A lista local de valores reais cobre os segredos conhecidos; o app não deve ter segredo nenhum (NFR2.4 da U1) | A cada serviço novo que o app usar |
