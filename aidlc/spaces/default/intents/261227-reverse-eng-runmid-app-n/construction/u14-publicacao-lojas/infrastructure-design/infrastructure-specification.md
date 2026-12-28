# Especificação de infraestrutura — U14 u14-publicacao-lojas

Fontes: `construction/u14-publicacao-lojas/nfr-design/security-design.md` (security-design), com a revisão `nfr-design/reviews/review-01.md` (R-01 e R-02 resolvidos aqui); `construction/u14-publicacao-lojas/nfr-requirements/security-requirements.md` e `tech-stack-decisions.md` (NFR1.5, NFR1.6, NFR4.16, NFR7.1 a NFR7.4, NFR8.5, NFR8.6, NFR9.9, NFR10.8); `inception/units-generation/unit-of-work.md` (unit-of-work), seção "### U14", no lugar do Design Funcional, que a U14 não tem (functional-spec); `inception/domain-design/components.md` (components), External Dependencies; `inception/contract-design/contract-summary.md` (contract-summary), contrato 3 e "Regras de dono e de mudança"; as entregas das U12 e U13 nesta etapa; `team.md` (Deployment, Testing Posture) e `project.md` (Forbidden); o código do `runmind-app-flutter`, conferido em 27/dez/2026: `android/app/build.gradle.kts`, `android/.gitignore`, `.gitignore`, `ios/Runner/Runner-prod.entitlements`, `ios/Runner/Runner-staging.entitlements`, `ios/Runner.xcodeproj/project.pbxproj`, `pubspec.yaml`, `Makefile` e `scripts/`.

A U14 é `packaging`. Ela não cria recurso de nuvem: o que ela configura são o build local, as chaves de assinatura e os dois consoles das lojas. Tudo o que é servidor fica no Google Cloud (`project.md`).

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Build local na máquina do mantenedor (macOS, Xcode e Android SDK), a partir da tag de versão em `main` | `team.md`, Deployment; o app não tem CI |
| Artefatos | AAB e IPA do sabor `prod`, mais a pasta de símbolos de depuração, guardados fora do git por tag (por exemplo `~/runmind-releases/vX.Y.Z+N/`) [assumption: local escolhido pelo mantenedor] | o mesmo binário passa pela busca, pelo fumaça e pelo envio |
| Canais de entrega | Play: teste interno → produção com rollout escalonado. Apple: TestFlight interno → App Store com liberação em fases | NFR7.1 |
| Ambientes | `prod` (`com.br.runmind.app`) vai para as lojas; `staging` (`com.br.runmind.app.staging`) só em teste interno, para a rodada completa em aparelho | NFR4.16; registros `staging` decididos na U12 |
| Mínimos | iOS 15.0 (`IPHONEOS_DEPLOYMENT_TARGET`, já assim) e `minSdk = 28` (já assim) | NFR1.5 |
| IaC | Nenhuma; os consoles são configurados à mão e o resultado fica no checklist | fluxo manual do time |
| Tamanho | Não se aplica | — |

## Ajustes de build e de plataforma

| Arquivo | Hoje | Passa a ser | Requisito |
|---|---|---|---|
| `android/app/build.gradle.kts` | `versionCode = 1000` e `versionName = "1.0.0"` fixos | `flutter.versionCode` e `flutter.versionName` (do `pubspec.yaml`, hoje `2.0.0+1000`) | NFR1.6 |
| `android/app/build.gradle.kts` | `targetSdk = 34` | o nível exigido pelo Play no dia do envio, no mínimo 35 | NFR1.5 |
| `android/app/build.gradle.kts` | `minSdk = 28`, mas o comentário acima de `compileSdk` ainda diz "minSdk and targetSdk remain at the planned values (23 / 34)" | `minSdk = 28` mantido; o comentário defasado sai (R-02) | NFR1.5 |
| `.gitignore` da raiz | `android/.gitignore` já barra `**/*.jks` e `key.properties` | acrescenta `android/app/keystore/` | NFR2.26 |
| `ios/Runner/Runner-prod.entitlements` e `Runner-staging.entitlements` | **têm `com.apple.developer.healthkit` = true e `healthkit.access`** | as duas chaves saem dos dois arquivos, e a capacidade HealthKit é desligada nos dois App IDs; Sign in with Apple e Associated Domains ficam | NFR3.3 (o `scan_binary.sh` pararia o envio) |
| `ios/Runner/PrivacyInfo.xcprivacy` | não existe | criado no alvo `Runner`, conforme security-design | NFR3.1 |
| `pubspec.yaml` (dev) | sem `sentry_dart_plugin` | `sentry_dart_plugin` com versão exata, para enviar os símbolos | NFR8.5 |
| Comando de build | — | `--obfuscate --split-debug-info=<pasta da tag>` nos dois builds de `prod` [assumption: o envio de símbolos ao Sentry desfaz a ofuscação nos relatos] | NFR8.5 |

## Chaves de assinatura (NFR2.26)

| Item | Onde fica | Cópia de segurança | Quem usa |
|---|---|---|---|
| Chave de upload do Android (`.jks`) | fora do repositório, em `KEYSTORE_PATH`; senhas e alias em `KEYSTORE_PASSWORD`, `KEY_PASSWORD`, `KEY_ALIAS` (já é assim no `build.gradle.kts`) | Secret Manager do Google Cloud, no projeto do RunMind [assumption] | `flutter build appbundle` |
| Chave de assinatura do app no Play | com o Google (Play App Signing ligado) | o Google guarda; a chave de upload pode ser trocada pelo console se perdida | Play Console |
| Certificado de distribuição e perfis da Apple | Keychain do mantenedor, assinatura automática do Xcode | o certificado pode ser gerado de novo no portal da Apple | `flutter build ipa` |
| `SENTRY_AUTH_TOKEN` | variável de ambiente da máquina; `sentry.properties` fora do git | gerado de novo no Sentry | `sentry_dart_plugin` |
| `~/.runmind/secret-values.txt` | só na máquina, fora do git; um valor por linha | — (é derivado dos segredos dos serviços) | `scan_binary.sh` |

## Configuração dos consoles

| Item | App Store Connect (`com.br.runmind.app`) | Google Play Console (`com.br.runmind.app`) |
|---|---|---|
| Registro do app | criado, com Sign in with Apple ligado no App ID e HealthKit desligado | criado, Play App Signing ligado |
| Produtos | `pro_monthly`, `pro_semestral`, `pro_yearly` (desenho da U12) aprovados junto com a primeira versão | os mesmos três, ativos |
| Testes | TestFlight interno; testadores de sandbox | trilha de teste interno; testadores de licença |
| Liberação | liberação em fases (7 dias, 1–2–5–10–20–50–100%), pausada ao chegar a 20% | rollout escalonado direto em 20%, depois 100% |
| Privacidade | rótulos de privacidade preenchidos de `store/data-declarations.md`; política `https://runmind.com.br/privacidade` | Data Safety preenchido da mesma tabela; link de exclusão `https://runmind.com.br/exclusao-de-dados`; mesma política |
| Revisão | notas de `store/review-notes.md`; conta de teste só no campo de credenciais | igual |
| Notificações ao servidor | URL das App Store Server Notifications V2 apontando para o `runmid-api` (contrato 3, dono U4) | tópico Pub/Sub das notificações em tempo real (contrato 3, dono U4) |
| Registro `staging` | `com.br.runmind.app.staging`, só TestFlight interno (U12) | `com.br.runmind.app.staging`, só teste interno (U12) |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| App Store Connect e TestFlight | distribuição iOS | à mão; envio pelo Xcode Organizer ou Transporter | exige o Xcode e o SDK do dia (NFR1.5) |
| Google Play Console | distribuição Android | à mão; envio do AAB pelo console | exige o `targetSdk` do dia |
| Sentry (projeto da U1) | saúde da versão e símbolos | release `com.br.runmind.app@X.Y.Z+N`, `dist` = build, `environment` = sabor | NFR8.5 |
| Cloud Logging (projeto do `runmid-api`, Cloud Run) | números de login e de reconexão do Strava | só consulta ao log de pedidos que o Cloud Run já grava; nenhuma mudança no backend | NFR8.6 |
| Cloud Run (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`) | congelamento na janela | conferido pela lista de revisões de cada serviço (só leitura) | NFR7.4 |
| Secret Manager (Google Cloud) | cópia da chave de upload | acesso só do mantenedor [assumption] | NFR2.26 |
| `https://runmind.com.br` (U5) | política, termos, exclusão | no ar antes do primeiro envio | NFR3.5 |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Projeto Sentry do app | U1 | U14 (releases e símbolos) | a U14 só envia símbolos e lê a saúde da versão |
| Produtos das lojas | U12 (IDs) | U14 (publicação), U4 (validação) | renomear um ID muda as três unidades juntas |
| `/verify`, notificações das lojas e credenciais das lojas | U4 | U14 (aponta os consoles para elas) | credenciais só no Google Cloud |
| `DELETE /users/me` com revogação na Apple | U3 | U14 (condição do Internal) | a U14 só confere a data do deploy |
| Páginas legais | U5 | U13, U14 | mesmas URLs no app e nas lojas |
| `check_secrets.sh` | U1 | U12, U14 (padrões novos) | regras só acrescentam |
