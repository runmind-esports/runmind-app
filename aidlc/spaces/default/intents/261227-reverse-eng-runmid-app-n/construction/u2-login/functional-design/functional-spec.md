# Especificação funcional — U2 u2-login

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U2) e `unit-of-work-story-map.md`: a U2 entrega os outros provedores, o L6, os 5 minutos, o Sair e a reautenticação da **US2.1** (`inception/user-stories/stories.md`), critérios AC2.1.1 a AC2.1.5, AC2.1.7 e AC2.1.8;
- `inception/requirements-analysis/requirements.md`: FR2.1, FR2.3 a FR2.5, FR2.7, FR2.9 e FR2.10;
- `inception/contract-design/contract-summary.md`:
  - contrato 1, `/auth/apple`, lado do app;
  - contrato 4, arquivos de associação, da U5;
  - contrato 5, `ProviderReturns`, da U1;
  - contrato 6, `ApiClient`, `Session` e rotas, da U1;
  - contrato 7, `Reauthenticator`, de que esta unidade é dona;
  - os endpoints `/auth/strava` e `/auth/garmin`;
- `inception/refined-mockups/mockups.md`: L1, L4 e L6 do design "Runmind Android: fluxo de telas";
- `inception/domain-design/decisions.md`: ADR-003 (retorno por Universal Link/App Link nos caminhos da web) e ADR-008 (sem aviso W14);
- resposta Q1 de `functional-design-questions.md`;
- a web atual: `src/features/strava/utils/oauth.ts` e `src/features/garmin/utils/oauth.ts`.

A U2 é uma unidade de tela (`ui`). O login com Google, a `Session`, o `ProviderReturns` e a L1 básica já existem na U1. A U2 acrescenta Strava, Garmin e Apple, o tratamento completo de erro, o Sair e a reautenticação.

## Configuração por sabor

Ficam no `BuildConfig` da U1, com a mesma regra de falhar no arranque quando falta uma chave:

| Chave | staging | prod |
|---|---|---|
| `STRAVA_CLIENT_ID` | o app Strava de staging | `165299` (Q1) |
| `GARMIN_CLIENT_ID` | o app Garmin de staging | o app Garmin de produção |
| `WEB_ORIGIN` | `https://staging.runmind.com.br` | `https://runmind.com.br` |

Os `redirect_uri` são `<WEB_ORIGIN>/auth/strava/callback` e `<WEB_ORIGIN>/auth/garmin/callback`, os mesmos caminhos da web (ADR-003). O app os recebe por Universal Link/App Link graças aos arquivos da U5.

## Fluxo 1 — Botões do L1 (AC2.1.1, AC2.1.7)

- **Ordem:** Google, Strava e Garmin nas duas plataformas; no iOS, a Apple vem por último. Cada botão tem o logo e "Entrar com <provedor>". O botão da Apple segue a diretriz da Apple. O L1 é sempre claro, então ele é preto.
- **Sem e-mail ou senha:** não há campo de e-mail, senha, cadastro nem recuperação de senha.
- **Sem bloqueio:** o L1 abre desde a primeira versão nas lojas, sem o bloqueio de lançamento da web (FR2.9).
- **Um login por vez:** cada botão tem o próprio carregamento. Enquanto um login está em andamento, os outros botões ficam desativados e um segundo toque no mesmo não faz nada.

## Fluxo 2 — Strava (AC2.1.2)

1. O app gera um `state` aleatório e registra o fluxo no `ProviderReturns` (`register(strava, login)`), que guarda o `state` e o prazo de 5 minutos.
2. Abre no navegador do sistema `https://www.strava.com/oauth/authorize` com `client_id`, `redirect_uri`, `response_type=code`, `scope=read,activity:read_all` e `state`. São os mesmos parâmetros da web.
3. O retorno chega por Universal Link/App Link em `/auth/strava/callback?code=…&state=…`. O `ProviderReturns` só o aceita com um fluxo do Strava pendente, dentro do prazo e com o `state` igual. Recusado, dá L6.
4. O app chama `POST /api/v1/auth/strava` com `{code}`, com o limite de 30 s, mostrando L4 "Conectando com Strava…".
5. A resposta 200 `AuthResponse` vai para a `Session.signIn`. A guarda de rotas da U1 leva ao chat ou ao onboarding.

## Fluxo 3 — Garmin (AC2.1.2)

1. O app gera `state` e um `code_verifier` de 32 bytes aleatórios em base64url, e calcula o `code_challenge` com SHA-256. Registra o fluxo (`register(garmin, login)`) com os dois.
2. Abre `https://connect.garmin.com/oauth2Confirm` com `client_id`, `response_type=code`, `state`, `redirect_uri`, `code_challenge` e `code_challenge_method=S256`.
3. O retorno chega em `/auth/garmin/callback?code=…&state=…` e é validado como no Strava.
4. O app chama `POST /api/v1/auth/garmin` com `{code, codeVerifier, redirectUri}` (30 s), mostrando L4.
5. A resposta 200 vai para a `Session.signIn`.

O `code_verifier` fica só no armazenamento seguro, junto com o fluxo pendente, e é apagado quando o fluxo termina.

## Fluxo 4 — Apple, só no iOS (AC2.1.3)

1. O app gera um `nonce` aleatório e pede a autorização à Apple pelo sistema, com o SHA-256 do `nonce` e os escopos de nome e e-mail.
2. **Cancelamento** na folha da Apple: volta ao L1, sem mensagem.
3. **Autorizou:** chama `POST /api/v1/auth/apple` com `{identityToken, authorizationCode, nonce, givenName?, familyName?}` (30 s), mostrando L4.
4. **Respostas:**
   - **200:** vai para a `Session.signIn`;
   - **401 `INVALID_APPLE_TOKEN`:** L6;
   - **503 `APPLE_UNAVAILABLE` ou 30 s sem resposta:** L6, com [ Tentar de novo ];
   - em nenhum caso o app repete sozinho (contrato 1).

## Fluxo 5 — Cancelamento, falha e 5 minutos (AC2.1.4)

- **Navegador:**
  - o corredor fecha o navegador ou toca em [ Cancelar ] na L4: o fluxo pendente é apagado e o app volta ao L1, sem mensagem (regra R9 da U1);
  - o provedor devolve erro (por exemplo `error=access_denied`): L6.
- **5 minutos sem retorno:** o `ProviderReturns` expira o fluxo. O carregamento do botão termina e aparece a L6 (FR2.5).
- **Troca do código falhou:** 4xx, 5xx, sem rede ou 30 s sem resposta dão L6. O fluxo pendente é apagado.
- **L6:**
  - mostra "Não foi possível entrar com <provedor>" e [ Tentar de novo ], que volta ao L1 com todos os botões ativos;
  - a mensagem é a mesma para todos os provedores e causas;
  - o detalhe técnico vai para o `ErrorReporter`, sem `code`, `state`, `verifier`, tokens ou URL.

## Fluxo 6 — Sair (AC2.1.5)

1. Em Conta (U13) ou no menu C9, o corredor toca em "Sair".
2. Um `ConfirmDialog` pergunta "Sair da sua conta?", com [ Sair ] e [ Cancelar ].
3. Com [ Sair ], a `Session.signOut` da U1 apaga tokens e fluxo pendente do armazenamento seguro, cancela as requisições em andamento e publica `ended(signedOut)`. A guarda leva ao L1, sem faixa de erro.

## Fluxo 7 — Reautenticação (AC2.1.8, contrato 7)

1. Uma unidade (a U13, por exemplo) recebe `ApiError.reauthRequired` numa ação sensível e chama `Reauthenticator.reauthenticate()`.
2. O app abre a folha de reautenticação. É o L1 numa folha sobre a tela atual, com o título "Confirme que é você", os botões dos provedores e [ Cancelar ].
3. **O corredor entra com um provedor**, pelos Fluxos 2 a 4:
   - a `Session` é trocada pelos tokens novos, sem passar pela guarda de rotas;
   - a folha fecha e `reauthenticate()` devolve `true`;
   - quem chamou refaz a ação uma vez.
4. **O corredor cancela, ou o login falha:**
   - a folha mostra L6 dentro dela;
   - [ Cancelar ] fecha a folha e `reauthenticate()` devolve `false`;
   - a ação não acontece, e o corredor continua na tela de onde saiu.
5. **Conta diferente:** se o login novo é de outra conta (`sub` diferente do da sessão atual), `reauthenticate()` devolve `false` e a folha mostra "Entre com a mesma conta". A sessão atual não muda.
6. **Uma reautenticação por vez:** uma segunda chamada enquanto uma está aberta recebe o mesmo resultado.

## Máquina de estados do login (por tentativa)

```mermaid
stateDiagram-v2
  [*] --> Pronto
  Pronto --> NoProvedor: toque num botão
  NoProvedor --> Pronto: cancelado
  NoProvedor --> Erro: erro do provedor, retorno recusado ou 5 min
  NoProvedor --> Trocando: retorno aceito ou Apple autorizou
  Trocando --> Entrou: 200
  Trocando --> Erro: 4xx, 5xx, rede ou 30 s
  Erro --> Pronto: Tentar de novo
  Entrou --> [*]
```
<!-- Text fallback: do Pronto o corredor toca num botão e vai ao provedor; cancelar volta a Pronto; erro, retorno recusado ou 5 minutos dão Erro (L6); um retorno aceito vai à troca do código; 200 entra; falha na troca dá Erro; Tentar de novo volta a Pronto. -->

`Trocando` é a L4 "Conectando com <provedor>…". `Erro` é a L6.

## Casos de borda

| Caso | Comportamento |
|---|---|
| Retorno do Strava ou do Garmin chega duas vezes (Universal Link e o navegador) | o `ProviderReturns` processa uma vez (U1) |
| Retorno chega com o app fechado | o arranque a frio recupera o fluxo gravado (U1) e segue para a troca |
| Botão da Apple no Android | não aparece |
| App sem os arquivos de associação no ar (U5) | o retorno abre a página da web; o app expira em 5 min e mostra L6 |
| Strava devolve um escopo menor que o pedido | segue; a troca é do servidor |
| Sair com uma reautenticação aberta | a folha fecha com `false` e o app vai ao L1 |
| Fonte em 200% | os botões quebram o texto em duas linhas, sem cortar |

## Fora do escopo

- O aviso W14 (AC2.1.6), que saiu da v1 pelo ADR-008.
- O login com Google, a sessão persistente e o perfil do JWT, já na U1.
- O endpoint da Apple, que é da U3.
- Os arquivos de associação, que são da U5.

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC2.1.1 | Fluxo 1 |
| AC2.1.2 | Fluxos 2 e 3 (Strava e Garmin); Google na U1 |
| AC2.1.3 | Fluxo 4 |
| AC2.1.4 | Fluxo 5 |
| AC2.1.5 | Fluxo 6 (Sair); a persistência fica na U1 |
| AC2.1.7 | Fluxo 1 |
| AC2.1.8 | Fluxo 7 |
