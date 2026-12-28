# Requisitos de segurança — U2 u2-login

Fontes:
- `construction/u2-login/functional-design/functional-spec.md` (functional-spec): configuração por sabor (Q1), Fluxos 2 a 7 e casos de borda; `frontend-components.md`;
- `inception/requirements-analysis/requirements.md` (requirements): NFR2, NFR7, NFR8 e as restrições C-T1 e C-R2;
- `inception/contract-design/contract-summary.md` (contract-summary): contratos 1, 4, 5 e 7;
- `construction/u1-esqueleto/nfr-requirements/security-requirements.md`: NFR2.1 a NFR2.6 e NFR8.1 da U1, que a U2 herda sem repetir;
- o `runmind-app-flutter` atual, conferido em 27/dez/2026: `PendingProviderFlow` guarda só provedor, propósito e datas; `ProviderReturns.handleLink` aceita só o retorno `runmind://` do Google; o `ErrorReporter` troca JWT, sequências longas e URLs `runmind://` por `[removido]`; os entitlements iOS já têm `applinks:runmind.com.br` (prod) e `applinks:staging.runmind.com.br` (staging); o `AndroidManifest.xml` só tem o filtro `runmind://oauth`, com `autoVerify="false"`.

## Ameaças consideradas

| Ativo | Ameaça | Requisito |
|---|---|---|
| Retorno de Strava e Garmin | Retorno forjado ou de outra tentativa (CSRF de login) | NFR2.1, NFR2.4 |
| `code` do Garmin | Código interceptado e trocado por outro app | NFR2.2 |
| `identityToken` da Apple | Token reaproveitado (replay) | NFR2.3 |
| `code`, `state`, `verifier`, `nonce`, tokens | Vazamento por log, Sentry ou URL | NFR2.5 |
| Sessão atual na reautenticação | Troca silenciosa por outra conta | NFR2.7 |
| Configuração do app | `client_secret` no binário | NFR2.6 |
| Links `https` do app | Outro app reivindicando os mesmos caminhos | NFR2.4 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.1 | **`state`.** Cada tentativa de Strava e Garmin gera um `state` com 32 bytes de `Random.secure()`, em base64url. O retorno só é aceito com fluxo pendente do mesmo provedor e propósito `login`, dentro dos 5 min e com `state` idêntico. O `state` vale para uma tentativa só e é apagado ao fim dela. | testes de casamento: aceito, sem fluxo, outro provedor, `connect` em vez de `login`, expirado, `state` diferente, `state` faltando |
| NFR2.2 | **PKCE do Garmin.** O `code_verifier` tem 32 bytes de `Random.secure()` em base64url (43 caracteres), e o `code_challenge` é o SHA-256 dele em base64url, com `S256`. O `verifier` fica só no armazenamento seguro, junto com o fluxo pendente, e é apagado em qualquer fim da tentativa: sucesso, cancelamento, erro ou 5 min. | teste com vetor conhecido da RFC 7636; teste que confere o armazenamento depois de cada fim |
| NFR2.3 | **`nonce` da Apple.** Cada tentativa gera um `nonce` com 32 bytes de `Random.secure()`. A Apple recebe o SHA-256 dele; o servidor recebe o valor cru (contrato 1). O `nonce` fica só em memória durante a tentativa e nunca é gravado. | teste de unidade do `AppleAuth` |
| NFR2.4 | **Links `https` do app.** O app só trata como retorno `https://<WEB_ORIGIN>/auth/strava/callback` e `/auth/garmin/callback`, com o host exato do sabor. No iOS, o entitlement de cada sabor já aponta para o host certo. No Android, a U2 acrescenta, por sabor, um `intent-filter` `https` com `android:autoVerify="true"` para os dois caminhos. Um `error` na consulta (por exemplo `access_denied`) dá L6. | teste de `handleLink` com host e caminho errados; revisão do `AndroidManifest.xml` de cada sabor; `adb shell pm get-app-links` mostrando `verified` |
| NFR2.5 | **Nada sensível sai do aparelho.** `code`, `state`, `verifier`, `nonce`, `identityToken`, `authorizationCode`, tokens e a URL de retorno nunca vão para log, Sentry ou analytics. A rede segura do `ErrorReporter` passa a trocar também a consulta de `/auth/<provedor>/callback`. | teste que captura eventos e log num login com falha em cada etapa e procura os valores de teste |
| NFR2.6 | **Só identificadores públicos no binário.** `STRAVA_CLIENT_ID` (`165299` em prod, Q1), `GARMIN_CLIENT_ID` e `WEB_ORIGIN` entram por `--dart-define-from-file`, por sabor, e o arranque falha se faltar um. Nenhum `client_secret` existe no app: a troca do código é do servidor. | teste do `BuildConfig`; busca por segredo no APK/IPA (U14) |
| NFR2.7 | **Reautenticação com a mesma conta.** Os tokens novos só substituem a sessão quando o `sub` do JWT novo é igual ao da sessão atual. Com `sub` diferente, os tokens novos são descartados sem gravar, a sessão atual fica como está e `reauthenticate()` devolve `false` (Fluxo 7). | teste do `Reauthenticator` com `sub` igual e diferente, conferindo o armazenamento seguro |
| NFR2.8 | **Navegador do sistema.** Strava e Garmin abrem no navegador do sistema (ASWebAuthenticationSession ou Custom Tabs, ou o navegador externo), nunca numa WebView. A Apple usa a folha nativa do sistema. | revisão do código; teste que confere o tipo de abertura |
| NFR2.9 | **Apple só no iOS.** No Android, o botão e o código da Apple não são usados. No iOS, o botão da Apple está sempre presente, porque o app oferece login social (C-R2). | teste de widget por plataforma |
| NFR2.10 | **Sair.** Usa o `Session.signOut` da U1, que apaga tokens e fluxo pendente e cancela as requisições em curso antes de mostrar o L1. | teste do `SignOutAction` |

## Relatórios de erro

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.1 | Cada L6 manda ao `ErrorReporter` um evento só, com o provedor, a etapa (`atProvider` ou `exchanging`) e a classe do erro (variante de `ApiError`, `cancelled`, `expired`, `providerError`, `rejected`). Mais nada da tentativa vai junto. Cancelamento pelo corredor não gera evento. | teste do filtro de eventos |
| NFR7.1 | Esses eventos dão, por provedor e degrau do rollout, a contagem de falhas de login no Sentry. Junto com os logins bem-sucedidos dos logs do backend, eles formam o "sucesso de login" de NFR7 [assumption: a conta exata é fechada na fase de Operação]. | consulta no Sentry por provedor e versão, feita na rodada em aparelho |

## Fora da U2

- **NFR3 (dados de Saúde):** não se aplica. Saúde saiu da v1 (ADR-007).
- **Sessão, armazenamento seguro, HTTPS e tempos limite:** herdados da U1 (NFR2.1 a NFR2.6 da U1).
- **Os arquivos de associação no servidor:** U5.
- **Entitlement de HealthKit:** os entitlements iOS atuais ainda declaram `com.apple.developer.healthkit`. Saúde saiu da v1, e a limpeza fica com a U14.

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| Sem fixação de certificado e sem detecção de root/jailbreak | mesma decisão da U1 (Q3 da U1) | junto com a U1 |
| Conta Garmin sem `redirect_uri` registrado para o app (open item do contrato 4) | sem ele o login Garmin não fecha; a U2 só entra no detalhe do Garmin depois da confirmação no portal do Garmin | antes do Code Generation da U2 |
