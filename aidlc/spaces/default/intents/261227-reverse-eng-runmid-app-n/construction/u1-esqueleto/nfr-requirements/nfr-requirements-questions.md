# Perguntas — NFR Requirements da U1 (u1-esqueleto)

A U1 é a base do app (unidade `ui`): ela define desempenho, segurança e as escolhas de tecnologia que as outras 12 unidades de tela herdam. Já está decidido e não é perguntado de novo: iOS 15 e Android 9 no mínimo (NFR1), tokens só no Keychain/Keystore e nunca em log (NFR2), 60% de cobertura e `very_good_analysis` (NFR5), PT-BR e EN (NFR6), acessibilidade (NFR10), tempos limite de 30 s e 120 s no chat (`contract-summary.md`) e o comportamento de sessão de `functional-spec.md`.

## Q1. [Desenvolvimento] Quais bibliotecas a U1 usa como base?

O código atual do `runmind-app-flutter` vai ser trocado (Units Generation, Q8), mas ele já usa um conjunto escolhido e testado: Riverpod 3 com geração de código, go_router, dio, freezed/json_serializable, flutter_secure_storage, app_links, url_launcher, sentry_flutter e package_info_plus.

A. Manter esse mesmo conjunto de bibliotecas no código novo (sem o `purchases_flutter` do RevenueCat, que sai)
B. Escolher de novo, biblioteca por biblioteca, nesta etapa
X. Other (please specify)

[Answer]: B. Escolher de novo, biblioteca por biblioteca, nesta etapa

## Q2. [Produto] Qual a meta de abertura a frio até a primeira tela?

O requisito traz 3 s num Android intermediário como hipótese (NFR9, AC1.1.7).

A. 3 s, medido num Android intermediário (por exemplo da linha Galaxy A5x) no sabor `prod` em modo release
B. 2 s, no mesmo tipo de aparelho
C. Sem meta numérica na U1; medir e decidir antes da U14
X. Other (please specify)

[Answer]: C. Sem meta numérica na U1; medir e decidir antes da U14

## Q3. [Segurança] Que proteções extras o app tem além de HTTPS e do armazenamento seguro?

A. Nenhuma extra: HTTPS com a confiança do sistema, sem fixar certificado e sem detectar aparelho com root/jailbreak
B. Fixar o certificado (pinning) dos quatro serviços
C. Detectar root/jailbreak e avisar o corredor, sem bloquear
X. Other (please specify)

[Answer]: A. Nenhuma extra: HTTPS com a confiança do sistema, sem fixar certificado e sem detectar aparelho com root/jailbreak

## Q4. [Operação] O Sentry coleta só crashes e erros ou também medidas de desempenho?

A. Só crashes e erros não tratados, em 100% dos casos
B. Crashes e erros, mais rastreamento de desempenho (tempo de abertura e de telas) em 10% das sessões
X. Other (please specify)

[Answer]: A. Só crashes e erros não tratados, em 100% dos casos

## Q5. [Desenvolvimento] Gerência de estado

Segue da Q1 (escolher de novo). Esta escolha vale para todas as unidades de tela.

A. Riverpod 3 com geração de código (`riverpod_generator`); o time já conhece e tem `riverpod_lint` no `analysis_options.yaml`
B. Bloc/Cubit (`flutter_bloc`)
C. Riverpod 3 sem geração de código (providers escritos à mão)
X. Other (please specify)

[Answer]: A. Riverpod 3 com geração de código (`riverpod_generator`)

## Q6. [Desenvolvimento] Roteamento

A guarda de rotas e as rotas nomeadas de `AppRoutes` (contrato 6) dependem desta escolha.

A. go_router (redirect para a guarda, rotas por nome)
B. auto_route (rotas geradas por código)
C. Navigator 2 escrito à mão
X. Other (please specify)

[Answer]: A. go_router (redirect para a guarda, rotas por nome)

## Q7. [Desenvolvimento] Cliente HTTP

A renovação única (10 × 401 → 1 refresh), os tempos limite e o cancelamento ao encerrar a sessão ficam neste cliente.

A. dio, com interceptadores para o token, a renovação e o 426
B. o pacote `http` do Dart, com um invólucro próprio
X. Other (please specify)

[Answer]: A. dio, com interceptadores para o token, a renovação e o 426

## Q8. [Desenvolvimento] Modelos e JSON

A. freezed + json_serializable (geração de código, igualdade e cópia)
B. dart_mappable
C. Classes escritas à mão, sem geração de código
X. Other (please specify)

[Answer]: A. freezed + json_serializable (geração de código, igualdade e cópia)

## Q9. [Desenvolvimento] Navegador do login e retorno do provedor

O cancelamento por plataforma (R9 de `functional-spec.md`) e o arranque a frio pelo link `runmind://` (R7a) dependem desta escolha.

A. `flutter_web_auth_2` para abrir o navegador do sistema (ASWebAuthenticationSession no iOS, Custom Tabs no Android), que devolve o retorno ou o cancelamento; mais `app_links` para links que chegam no arranque a frio
B. `url_launcher` para abrir o navegador e `app_links` para todo retorno, com o cancelamento detectado pela volta ao primeiro plano
X. Other (please specify)

[Answer]: A. `flutter_web_auth_2` para abrir o navegador do sistema, mais `app_links` para links no arranque a frio

## Q10. [Desenvolvimento] Armazenamento seguro e preferências

A. `flutter_secure_storage` para tokens e o fluxo pendente; `shared_preferences` para tema, idioma e versão mínima
B. `flutter_secure_storage` para tudo
X. Other (please specify)

[Answer]: A. `flutter_secure_storage` para tokens e o fluxo pendente; `shared_preferences` para tema, idioma e versão mínima

## Consolidated Summary Confirmation

- Bibliotecas escolhidas de novo [Q1]: Riverpod 3 com geração de código [Q5], go_router [Q6], dio [Q7], freezed + json_serializable [Q8], `flutter_web_auth_2` + `app_links` para o login e o retorno [Q9], `flutter_secure_storage` para tokens e fluxo pendente e `shared_preferences` para tema, idioma e versão mínima [Q10]; sem `purchases_flutter`.
- Sem meta numérica de abertura a frio na U1; medir e decidir antes da U14 [Q2].
- Nenhuma proteção extra: HTTPS com a confiança do sistema, sem pinning e sem detectar root/jailbreak [Q3].
- Sentry só com crashes e erros não tratados, em 100% dos casos, sem rastreamento de desempenho [Q4].

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
