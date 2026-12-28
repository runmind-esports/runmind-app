# Entrega às lojas — U14 u14-publicacao-lojas

Fontes: `construction/u14-publicacao-lojas/nfr-design/security-design.md` (security-design), "Caminho do envio", "Busca de segredos no binário", "Rodada em aparelho" e "Controles do rollout", com a revisão `nfr-design/reviews/review-01.md` (R-01 e R-02 resolvidos aqui); `construction/u14-publicacao-lojas/nfr-requirements/tech-stack-decisions.md` (NFR1.5, NFR1.6, NFR4.16, NFR7.1 a NFR7.4, NFR8.5, NFR9.9, NFR10.8); `inception/units-generation/unit-of-work.md` (unit-of-work), "### U14" (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), "Regras de dono e de mudança"; os `cicd-pipeline.md` das U12 e U13 desta etapa; `team.md` (Way of Working, Testing Posture, Deployment) e `project.md` (Forbidden); o `Makefile` e os `scripts/` do `runmind-app-flutter`, conferidos em 27/dez/2026.

Não há CI para o app (`team.md`). O caminho abaixo roda na máquina do mantenedor, de `main` limpo até o envio manual. Cada passo vermelho para o caminho, e a saída de cada passo vai para `store/release-checklist.md` (versionado, sem nenhum segredo).

## Antes de começar (condições de entrada)

| Item | Como se confere | Falha |
|---|---|---|
| `main` limpo | `git status` vazio; com o remote do GitHub criado (`team.md`), também igual ao remoto | para |
| Exigência das lojas no dia | `targetSdk` exigido pelo Play e versão do Xcode/SDK exigida pela Apple, lidos nas páginas oficiais; valor e data no checklist (NFR1.5) | para se o projeto estiver abaixo |
| Lista de valores reais | `~/.runmind/secret-values.txt` existe e não está vazio; o checklist registra a data da última atualização (R-01) | o `scan_binary.sh` para sozinho se o arquivo faltar ou estiver vazio |
| U3 e U4 em produção | data do último deploy de `runmid-api` com a revogação da Apple (U3) e o `/verify` (U4), lida nas revisões do Cloud Run | para antes do Internal |
| Páginas legais no ar | `https://runmind.com.br/privacidade`, `/termos`, `/exclusao-de-dados` abrem | para |
| Fontes dos números do rollout | as consultas do `monitoring-design.md` devolvem dados do app | para antes do Internal (NFR8.6) |

**Quem atualiza a lista de valores reais:** o mantenedor, sempre que gira ou cria um segredo em `runmid-api`, `cara-cracha`, `chat-agent`, nas lojas, no Stripe ou no Sentry. Com mais de 90 dias desde a última atualização, o checklist pede uma revisão antes de seguir [assumption: prazo proposto].

## Etapas

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` | sim |
| 2 | Análise, testes e piso de 60% | `make check` | sim |
| 3 | Segredos no repositório | `make secrets` (com as regras novas: `*.jks`, `*.keystore`, `*.p12`, `*.p8`, `*.mobileprovision`, `sentry.properties`; padrões da U12) | sim |
| 4 | Número de build | `make version-gate` (build > 6) e build maior que o último enviado a cada loja | sim |
| 5 | SDKs proibidos | `make crashlytics-gate`; `purchases_flutter` fora do `pubspec.lock` | sim |
| 6 | Teste do próprio scanner | `./scripts/test_scan_binary.sh` | sim |
| 7 | Tag de versão | `git tag vX.Y.Z+N` em `main`, só com 1–6 verdes; `git push` da tag quando houver remote | — |
| 8 | Build do `prod` a partir da tag | `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=<pasta da tag> --dart-define-from-file=env/prod.json`; o mesmo com `flutter build ipa --flavor prod` | sim |
| 9 | Busca no binário | `./scripts/scan_binary.sh <aab> <ipa>`: confere primeiro as chaves de `env/prod.json` contra `env/prod.example.json`, depois extrai tudo, varre bytes e UTF-16, valores reais, SDKs proibidos e permissões de Saúde | sim |
| 10 | Conferência do Android | `aapt2 dump badging` no APK gerado do AAB: versão e build iguais ao `pubspec.yaml`, `minSdk` 28, `targetSdk` do dia | sim |
| 11 | Símbolos ao Sentry | `sentry_dart_plugin` com `SENTRY_AUTH_TOKEN` do ambiente | sim |
| 12 | Relatório de privacidade | "Generate Privacy Report" no arquivo do Xcode; todo SDK com manifesto | sim |
| 13 | Rodada completa em `staging` (release) | login, chat, Strava, compra e restauração de teste, código promocional, exclusão de conta (com Apple), M1 com 426, VoiceOver, TalkBack, fonte em 200%; crash forçado visto no Sentry (NFR4.16, NFR8.5, NFR10.8) | sim |
| 14 | Fumaça do `prod` | o mesmo AAB por `bundletool build-apks --connected-device`; o mesmo IPA pelo TestFlight interno: entrar, mandar mensagem, conectar o Strava; abertura a frio, média de 5 (NFR9.9) | sim (a abertura acima da meta só vira risco) |
| 15 | Envio | AAB no teste interno do Play Console; IPA no App Store Connect pelo Xcode Organizer ou Transporter | — |

Proposta: um alvo `make release-check` roda as etapas 1 a 6 em sequência e escreve as saídas no checklist; as etapas 8 a 12 ficam num `scripts/release_build.sh <tag>` que faz `git worktree add` da tag numa pasta limpa antes de buildar, para o binário sair exatamente da tag [assumption: nomes propostos].

**Itens das outras unidades que entram no checklist:** Billing Library trazida pelo `in_app_purchase_android` e a exigida no dia (U12, R-03); comportamento do Play com compra recusada depois de 7 dias, ou o registro de que a mensagem repetida é aceita (U12, R-02); U3 em produção antes do Internal (U13, R-03).

## Promoção (NFR7.1 a NFR7.4)

| Degrau | Play | Apple | Para avançar |
|---|---|---|---|
| Internal, 7 dias | trilha de teste interno | TestFlight interno | nenhum crash nem login falho sem causa conhecida |
| 20%, 7 dias | produção, rollout escalonado em 20% | liberação em fases, pausada ao chegar a 20% [assumption: a pausa total cabe nos 30 dias que a Apple permite] | sessões sem crash, login e reconexão do Strava dentro do critério e não piores que no degrau anterior |
| 100% | rollout completo | liberação retomada até 100% | — |

- A promoção é manual, pelo mantenedor, e cada degrau anota data, percentual e os três números com a fonte no checklist.
- **Congelamento:** do Internal ao 100%, nenhum deploy de `runmid-api`, `cara-cracha`, `chat-agent` ou `backoffice` (`project.md`). A conferência é a lista de revisões do Cloud Run de cada serviço, sem revisão nova na janela.

## Volta atrás (NFR7.3)

1. Pausar: "interromper o rollout" no Play; pausar a liberação em fases na Apple.
2. Forçar a atualização: resposta HTTP 426 com `X-RunMind-Version` (o app já mostra a M1).
3. Corrigir para frente: nova versão pelo mesmo caminho, desde a etapa 1, com build maior.

**Aberto:** o lado do app do 426 está pronto (`lib/core/network/api_client.dart`), mas não achei no `runmid-api` nem no `chat-agent` quem responda 426, e o app não manda a própria versão no pedido. Falta decidir quem emite o 426, como ele sabe a versão do app e como a versão mínima sobe sem deploy de backend na janela (uma variável nova no Cloud Run cria revisão). Até isso existir, a volta atrás é só pausar e corrigir para frente.

## Segredos no build

- `env/prod.json` fica só na máquina; só as chaves do exemplo podem ir (etapa 9).
- Chave de upload e senhas por variável de ambiente; cópia no Secret Manager do Google Cloud [assumption]; certificados da Apple no Keychain; `SENTRY_AUTH_TOKEN` só no ambiente.
- O `scan_binary.sh` mostra só o arquivo e o rótulo do padrão achado, nunca o valor, para o checklist não guardar segredo.
