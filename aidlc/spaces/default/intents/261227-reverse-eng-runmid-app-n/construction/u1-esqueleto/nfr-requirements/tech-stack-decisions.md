# Decisões de tecnologia — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6, NFR10 e a restrição de construção do zero; `inception/contract-design/contract-summary.md` (contract-summary), contratos 5 e 6; `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` (technology-stack), para os tokens visuais e o modelo de tema da web; `team.md` (Code Style e Testing Posture); respostas Q1 e Q5–Q10 de `nfr-requirements-questions.md`.

O código novo do `runmind-app-flutter` escolhe as bibliotecas de novo [Q1]. Estas escolhas valem para as 12 unidades de tela; mudar uma delas depois exige revisitar esta etapa da U1.

## Plataforma

| ID | Decisão |
|---|---|
| NFR1.1 | Flutter estável com o Dart do próprio Flutter; iOS 15 como mínimo do projeto iOS e `minSdkVersion` 28 (Android 9) no projeto Android, para a loja não oferecer o app abaixo disso. |

## Bibliotecas

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Estado | Riverpod 3 com `riverpod_generator` e `riverpod_lint` [Q5] | Bloc/Cubit; Riverpod sem geração | Providers testáveis sem widget (a lógica tem teste antes, Testing Posture); o `riverpod_lint` já está no `analysis_options.yaml` do time. Bloc pede mais código por tela; Riverpod à mão perde a checagem do gerador |
| Rotas | go_router [Q6] | auto_route; Navigator 2 à mão | `redirect` cobre a guarda de rotas (functional-spec, seção 3) e as rotas por nome de `AppRoutes` (contrato 6). auto_route acrescenta geração sem ganho aqui; Navigator 2 à mão é muito código para a guarda |
| HTTP | dio [Q7] | pacote `http` com invólucro | Interceptadores prontos para o token, a renovação única, o 426 e o cancelamento (`CancelToken`) ao encerrar a sessão |
| Modelos | freezed + json_serializable [Q8] | dart_mappable; classes à mão | Igualdade e cópia geradas, e JSON tolerante a campo novo (contract-summary, regras de mudança); é o padrão de geração do time (Code Style) |
| Login no navegador | `flutter_web_auth_2` [Q9] | `url_launcher` + `app_links` só | Usa ASWebAuthenticationSession no iOS e Custom Tabs no Android e devolve o retorno ou o cancelamento, o que atende R9 sem depender só da volta ao primeiro plano |
| Links de retorno | `app_links` [Q9] | — | Entrega o `runmind://` que chega no arranque a frio ou em segundo plano (R7a); a U2 reaproveita para os Universal/App Links |
| Armazenamento seguro | `flutter_secure_storage` [Q10] | guardar tudo no seguro | Tokens e fluxo pendente (NFR2.1, NFR2.5) |
| Preferências | `shared_preferences` [Q10] | guardar no seguro | Tema, idioma e versão mínima não são segredos; leitura rápida no arranque |
| Erros | `sentry_flutter` | Crashlytics | Exigido por FR1.8; Crashlytics fica fora (requirements, fora do escopo) |
| Versão e build | `package_info_plus` | — | Versão instalada para a M1 e o rodapé (U13) |
| Abrir loja e links externos | `url_launcher` | — | [ Abrir a loja ] da M1 e links das outras unidades |
| Tradução | `flutter_localizations` + `gen-l10n` com ARB | pacotes de terceiros | Padrão do time (Code Style), PT-BR modelo e EN fallback |
| Testes | `flutter_test`, `mocktail`, `http_mock_adapter` | — | Os mesmos do time (Testing Posture) |

**Fora do código novo:** `purchases_flutter` (RevenueCat), Firebase Crashlytics e pacotes de Saúde.

## Qualidade e convenções

| ID | Decisão |
|---|---|
| NFR5.1 | `scripts/check_coverage.sh <piso>` lê o relatório de `flutter test --coverage`, ignora `*.g.dart`, `*.freezed.dart` e os arquivos de l10n gerados, e falha abaixo de 60% de linhas. É a última parte do comando de verificação de cada unidade. |
| NFR5.2 | `flutter analyze` sem erros com `very_good_analysis` estrito e `riverpod_lint`, com as duas exceções do time (`public_member_api_docs`, `lines_longer_than_80_chars`). |
| NFR5.3 | A lógica (sessão, rede, guarda de rotas, retorno de login, versão mínima) tem o teste escrito antes da implementação, começando falhando; as telas recebem testes de widget depois de prontas. |
| NFR6.1 | 100% dos textos de interface nos ARB `app_pt.arb` (modelo) e `app_en.arb`; nenhuma string de interface fixa no código, conferido na revisão do código e por um teste de widget que abre as telas da U1 em EN e procura texto em português. |
| NFR10.1 | Todo controle interativo tem `Semantics` com rótulo; textos escalam até 200% sem cortar ações; estado nunca só por cor; contraste de 4.5:1 e alvo de 48dp (design-system-mapping). |

## Estrutura do código

- Pastas por capacidade (`lib/core/` para AppShell, DesignSystem, Session, NetworkCore, ProviderReturns e AppPreferences; `lib/features/<capacidade>/` para as telas), com as interfaces do contrato 6 em `lib/core`.
- Uma unidade navega pelo nome da rota e nunca importa a tela de outra unidade (contrato 6).
