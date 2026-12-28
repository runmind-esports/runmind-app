# Decisões de tecnologia, build e rollout — U14 u14-publicacao-lojas

Fontes: `inception/units-generation/unit-of-work.md` (unit-of-work), seção "### U14"; `inception/requirements-analysis/requirements.md` (requirements), FR1.2, FR12.1, FR12.3, NFR1, NFR4, NFR5, NFR6, NFR7, NFR8, NFR9 e NFR10; `inception/domain-design/decisions.md`, ADR-008; `construction/u1-esqueleto/nfr-requirements/performance-requirements.md`, NFR9.1, que deixa a meta de abertura a frio para antes da U14; `team.md` (Deployment, Testing Posture e Way of Working); `project.md` (Forbidden: sem deploy de backend na janela de rollout); o código do `runmind-app-flutter`, conferido em 27/dez/2026: `pubspec.yaml` (`version: 2.0.0+1000`), `Makefile`, `scripts/version_gate.sh` e `android/app/build.gradle.kts` (`minSdk = 28`, `targetSdk = 34`, `versionCode = 1000` e `versionName = "1.0.0"` fixos).

## Ferramentas

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Build | Local, na máquina do mantenedor, a partir da tag de versão em `main`: `flutter build appbundle --flavor prod --release --dart-define-from-file=env/prod.json` e `flutter build ipa --flavor prod --release --dart-define-from-file=env/prod.json` | Codemagic; GitHub Actions | `team.md`: sem Codemagic e sem CI para o app |
| Envio | Play Console (upload do AAB) e Xcode Organizer ou o app Transporter (IPA), feitos à mão | fastlane | Um mantenedor, poucos envios; fastlane é mais uma ferramenta para manter sem ganho agora |
| Busca no binário | `scripts/scan_binary.sh` em `sh`, com `unzip` e `grep`, no mesmo estilo de `check_secrets.sh` | ferramenta de terceiros (gitleaks, trufflehog) | Sem dependência nova; os padrões são poucos e conhecidos (NFR2.23) |
| Textos das lojas | Pasta `store/` no `runmind-app-flutter`: `listing/pt-BR/`, `listing/en-US/`, `review-notes.md`, `data-declarations.md` e `release-checklist.md` | só no console das lojas | Fica versionado, revisável e igual entre as duas lojas |
| Símbolos de depuração | `sentry_dart_plugin` envia os dSYM do iOS e os símbolos do build ao Sentry depois de cada build de release, com `SENTRY_AUTH_TOKEN` do ambiente | `sentry-cli` à mão | Integra com `flutter build`; sem símbolos, os crashes nativos do iOS não são legíveis |

## Requisitos de build e envio

| ID | Requisito | Como verificar |
|---|---|---|
| NFR1.5 | O binário de produção declara iOS 15 como mínimo e `minSdk` 28; o `targetSdk` atende a exigência do Google Play na data do envio. Hoje o `build.gradle.kts` tem `targetSdk = 34`, abaixo do que o Play pede para atualizações desde 31/ago/2025 (API 35), então precisa subir [assumption: o nível exato é conferido no Play Console no dia do envio]. | `aapt2 dump badging` no APK gerado do AAB; o Play Console aceita o envio sem aviso de API alvo |
| NFR1.6 | Número de build: `make version-gate` passa (build > 6, último build do Capacitor) e cada envio tem número maior que o anterior na mesma loja. O `versionCode` e o `versionName` do Android vêm do `pubspec.yaml` (`flutter.versionCode`, `flutter.versionName`); hoje estão fixos em 1000 e "1.0.0" no `build.gradle.kts`, o que repetiria o número no segundo envio e diverge do `2.0.0` do `pubspec.yaml`. | `make version-gate`; `aapt2 dump badging` mostra o mesmo número e versão do `pubspec.yaml` |
| NFR5.10 | A tag de versão só é criada com `make check` verde (analyze, testes e 60% de linhas), `make secrets`, `make version-gate` e `make crashlytics-gate`. O binário sai da tag, nunca de uma árvore com mudanças locais. O `scan_binary.sh` roda no binário antes do envio. | `release-checklist.md` com o commit da tag, as saídas dos comandos e `git status` limpo |
| NFR4.16 | A rodada única em aparelho de verdade (`team.md`) usa o binário de release e confere, no sabor `staging`: login, envio no chat, conexão do Strava, compra de teste e restauração, exclusão de conta e a tela M1 ao receber 426. | Itens marcados no `release-checklist.md`, com aparelho e versão do sistema |
| NFR6.5 | A ficha das lojas (nome, descrição, palavras-chave, capturas) existe em PT-BR (principal) e EN. Os textos de permissão do `Info.plist` têm versão PT-BR e EN (`InfoPlist.strings`). | Conferir `store/listing/pt-BR` e `store/listing/en-US`; abrir o app com o aparelho em inglês e ver um pedido de permissão em EN |
| NFR8.5 | Cada build de release manda ao Sentry a versão, o número de build, o sabor `prod` e os símbolos de depuração; um crash de teste no binário de `staging` aparece no Sentry com o arquivo e a linha. | Crash forçado no `staging` antes do envio; evento visto no Sentry |
| NFR9.9 | Antes do primeiro envio, o tempo de abertura a frio até a primeira tela é medido no binário de `prod` num Android intermediário. A meta proposta é ≤ 3 s (NFR9) [assumption: o número é confirmado no gate]. Acima da meta, o envio não para, mas fica registrado como risco para o degrau Internal. | Medida com `adb shell am start -W` (TotalTime), média de 5 aberturas, registrada no checklist |
| NFR10.8 | A rodada em aparelho inclui VoiceOver (iOS) e TalkBack (Android) nas telas de login, chat, Planos e Conta, e fonte do sistema em 200% sem ação cortada. | Itens marcados no `release-checklist.md` |

## Rollout (feito na fase de Operação)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR7.1 | Degraus: 7 dias em Internal (teste interno no Play; TestFlight interno no iOS) → 7 dias em 20% → 100%, promovidos à mão pelo mantenedor. No Play, o rollout escalonado usa 20% direto. No iOS, a liberação em fases da Apple tem passos fixos em 7 dias (1, 2, 5, 10, 20, 50, 100%); o degrau de 20% é feito pausando a liberação quando ela chega a 20% e retomando depois de 7 dias [assumption: a pausa total cabe nos 30 dias que a Apple permite]. | Registro da data e do percentual de cada degrau no `release-checklist.md` |
| NFR7.2 | Critério de cada degrau: sessões sem crash, sucesso de login e sucesso de reconexão do Strava. O requisito pede "iguais ou melhores que o app Capacitor no mesmo período", mas não há usuários do Capacitor (ADR-008), então não há base de comparação. Proposta [assumption, para confirmar no gate]: sessões sem crash ≥ 99,5%, login ≥ 95%, reconexão do Strava ≥ 90%, e nenhum dos três pior que no degrau anterior. No Internal, com poucos testadores, vale: nenhum crash sem causa conhecida e nenhum login falho sem causa conhecida. | Os três números anotados no `release-checklist.md` em cada degrau, com a fonte de cada um |
| NFR7.3 | Se algum número fica abaixo do critério, o rollout pausa (pausar o rollout escalonado no Play; pausar a liberação em fases no iOS). O app de loja não volta para a versão anterior: o caminho é a atualização forçada por HTTP 426 + `X-RunMind-Version` e uma versão nova corrigida. | Procedimento escrito no `release-checklist.md`; o teste da M1 em NFR4.16 |
| NFR7.4 | Durante a janela (do Internal ao 100%), nenhum deploy de `runmid-api`, `cara-cracha`, `chat-agent` ou `backoffice`; o único mecanismo permitido é a atualização forçada (426). A U3 e a U4 sobem antes do primeiro envio. | Data do último deploy de cada serviço anterior à data do degrau Internal; nenhum deploy registrado no Cloud Run durante a janela |
| NFR8.6 | Fonte dos três números de NFR7.2: sessões sem crash vêm do Sentry (saúde da versão) e dos consoles das lojas. Sucesso de login e de reconexão do Strava ainda não têm fonte definida no app; precisam de uma antes do degrau Internal [assumption: contagem por endpoint nos logs do `runmid-api` no Cloud Logging, sem mudar o backend, se esses logs já existirem]. | Fonte escolhida e anotada no `release-checklist.md` antes do Internal |

## O que não se aplica à U14

- **NFR3 de Saúde nas lojas:** as declarações de Saúde de FR12.1 saem (ADR-007); NFR3.3 confere que o binário não pede permissão de Saúde.
- **Telas:** a U14 não tem tela própria; i18n e acessibilidade das telas ficam com as unidades de tela, e a U14 só confere no aparelho (NFR6.5, NFR10.8).
