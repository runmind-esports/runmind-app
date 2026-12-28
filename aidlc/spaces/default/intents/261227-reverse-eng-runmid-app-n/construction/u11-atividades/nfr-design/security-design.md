# Desenho de segurança — U11 u11-atividades

Fontes: `construction/u11-atividades/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md` (R-01 e R-02 resolvidos aqui); `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec), "Endpoints usados" e fluxo 5; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `inception/domain-design/decisions.md`, ADR-004; o código do `runmind-app-flutter`: `lib/core/observability/error_reporter.dart`, `lib/core/network/api_client.dart` e `pubspec.yaml` (sem `sentry_dio`), conferidos em 27/dez/2026.

A U11 herda as camadas da U1 (armazenamento seguro, NetworkCore, Sentry com filtro). Este desenho trata dos dois dados novos: o token curto do Strava e as atividades do corredor.

## Dois clientes, dois tokens (NFR2.8)

```
ActivitiesApi ──> ApiClient (U1) ──> runmid-api        JWT do RunMind
StravaDetailClient ──> dio próprio ──> www.strava.com  token curto do Strava
```
<!-- Text fallback: a lista e o token curto saem pelo ApiClient da U1 até o runmid-api, com o JWT; o detalhe sai por um dio próprio do StravaDetailClient até www.strava.com, com o token curto. Os dois caminhos não se cruzam. -->

| Regra do `StravaDetailClient` | Como |
|---|---|
| URL base fixa | `https://www.strava.com/api/v3/`, constante no código, fora do `BuildConfig` |
| Host conferido | um interceptador recusa, antes do envio, qualquer pedido cujo `uri.host` não seja `www.strava.com` ou cujo esquema não seja `https` |
| Sem interceptadores da U1 | sem `TokenInterceptor`, sem renovação, sem 426; o JWT nunca entra neste cliente |
| Token só por cabeçalho | `Authorization: Bearer <token curto>`, posto pelo próprio cliente; nunca na URL |
| O inverso | o `ApiClient` nunca recebe o token curto; ele só sai do `ActivitiesApi.shortToken()` para dentro do `StravaDetailClient` |

## Token curto só em memória (NFR2.7, NFR2.10)

- Fica num campo privado do `StravaDetailClient`, com o `expiresAt`. Nada de `SecureStore`, `Preferences`, arquivo ou cache do dio.
- É apagado em 401 da API v3, em `expiresAt` menos 60 s e quando a `Session` publica `ended` (o provider do cliente é descartado).
- O app não troca código do Strava e não tem `client_secret`: o detalhe usa só o token que o `runmid-api` entrega (ADR-004). O `check_secrets.sh` da U1 e a busca no binário da U14 cobrem o código e o binário.

## Sem log e sem migalha com o token (NFR2.7, R-01)

| Ponto de vazamento | Controle |
|---|---|
| Log do dio | o `StravaDetailClient` não registra `LogInterceptor` nem nenhum interceptador que imprima pedido, cabeçalho ou resposta, em nenhum sabor |
| Migalhas de HTTP do Sentry | o app não usa `sentry_dio` (não está no `pubspec.yaml`), e o `StravaDetailClient` não ganha integração de migalha. Além disso, o `ErrorReporter.beforeBreadcrumb` passa a descartar toda migalha de HTTP com host `www.strava.com` (hoje ele mantém a URL sem query, o que deixaria o `id` da atividade) |
| Mensagem de exceção | o `beforeSend` da U1 já troca a mensagem de um `DioException` por tipo, método, status e caminho; para o host `www.strava.com`, o caminho vira `/api/v3/activities/[id]` |
| Rede de segurança | o `scrub` da U1 já troca sequências longas sem espaço (mais de 32 caracteres) por `[removido]`; o token curto do Strava, de 40 caracteres, cai nessa regra |

**Teste:** um fluxo de detalhe com 401, 401 e com um corpo de erro que contém o token de teste; o log capturado e os eventos e migalhas entregues ao transporte falso do Sentry não contêm o token nem o corpo.

## Regra do `providerNotConnected` (NFR2.9)

- O interceptador olha o `code` do corpo antes da regra geral do 401, e só os dois códigos `STRAVA_NOT_CONNECTED` e `STRAVA_TOKEN_EXPIRED` mudam o caminho.
- Um 401 sem esses códigos segue a U1: renova uma vez e, no segundo 401, encerra a sessão.
- **Testes** em `api_client_test.dart`: os dois códigos (com 401 e com 404) não chamam `POST /api/auth/refresh` e a sessão continua `authenticated`; um 401 comum continua renovando.

## Dado pessoal das atividades (NFR8.2, R-02)

O NFR8.2 está na família NFR8, como o NFR8.1 da U1, mas cobre o dado pessoal das atividades sob a LGPD (nomes, datas, distâncias, FC, cadência, calorias). O NFR3 (Saúde do aparelho) segue N/A.

- **Onde fica:** só no estado do `ActivitiesRepository` e do detalhe, em memória; o cache HTTP do dio fica desligado nos dois clientes; nada vai para disco.
- **Sentry:** o evento leva o tipo do erro, o status HTTP e o endpoint sem query; nunca o corpo da resposta, nunca o cabeçalho. O `ErrorReporter` não recebe objetos `Activity`.
- **Teste do filtro:** um erro do `StravaDetailClient` com um corpo que traz nome da atividade e FC sai do `beforeSend` sem o corpo e sem o cabeçalho.

## Herança da U1 (NFR2.1, NFR2.6, NFR8.1)

| Requisito | Na U11 |
|---|---|
| NFR2.1 | a U11 não grava nada no armazenamento seguro; os tokens da sessão continuam só no Keychain/Keystore da U1 |
| NFR2.6 | em `ended`, o `ActivitiesRepository` e o `StravaDetailClient` são descartados; a lista e o token curto saem da memória junto com a sessão |
| NFR8.1 | os eventos da U11 passam pelo mesmo `beforeSend` e `beforeBreadcrumb`, com só o `sub` como `user.id` |

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Token curto em disco, log ou Sentry | campo privado em memória; sem `LogInterceptor`; migalhas do host do Strava descartadas | NFR2.7 |
| JWT enviado ao Strava, ou token curto ao RunMind | dois clientes separados; host conferido antes do envio | NFR2.8 |
| Erro do Strava derruba a sessão | `providerNotConnected` antes da regra do 401 | NFR2.9 |
| `client_secret` no app | sem troca de código no app; `check_secrets.sh` e busca no binário (U14) | NFR2.10 |
| FC e atividades em disco ou no Sentry | só memória; filtro sem corpo nem cabeçalho | NFR8.2 |
