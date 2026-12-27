# Requirements Analysis — Perguntas

Base: `intent-statement.md` (paridade total com o app RunMind atual; landing, Portal e páginas legais ficam na web), `scope-document.md` e `intent-backlog.md` (14 capacidades, tudo Must, ordem do plano GSD, construção do zero), o plano `runmind-app-flutter/.planning/REQUIREMENTS.md` (a spec de entrada) e o mapeamento do app atual em `aidlc/spaces/default/codekb/runmid-app/`. As perguntas abaixo cobrem só os pontos em que o plano GSD e o app atual divergem, ou em que falta um número que só você sabe.

## Q1. [Produto] Projetos, pastas e anexos de imagem no chat entram nesta primeira versão?

O app atual tem projetos (pastas com ícone) e anexo de imagens no chat, e o fluxo de navegação aprovado em Rough Mockups mostra "Conversas e projetos" (C10 a C12). O plano GSD, porém, deixa isso fora do MVP (CHAT-09, adiado para a v2 como POL-05). A regra de paridade diz que, em divergência, o app atual vale.

A. Entram na v1: projetos, pastas e anexos de imagem, com paridade com a web
B. Entram só os projetos e pastas; anexos de imagem ficam para depois
C. Ficam para depois dos 100%, como diz o plano GSD
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Produto] A lista de espera existe dentro do app Flutter?

Na resposta de Scope Definition (Q2) a lista de espera entrou no backlog, mas em Rough Mockups vimos que, no app atual, ela só existe na landing page (modais de `waitlist` em `/`), que ficou fora do Flutter.

A. Não: a lista de espera fica só na landing web; no app não existe tela de lista de espera
B. Sim: o app mostra uma tela de lista de espera para quem ainda não tem acesso
C. Sim, mas só como link que abre a página da lista de espera na web
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [Produto] O app Flutter bloqueia o login até o lançamento, como a web faz hoje?

Em produção (`runmind.com.br`) a web esconde o login e `/login` redireciona para a landing até o lançamento de 04/01/2027 (`frontendHost.ts`, `waitlist/launch.ts`). Isso decide se o binário das lojas abre direto no login ou mostra outra tela antes dessa data.

A. Não bloqueia: o login fica aberto no app desde a primeira versão nas lojas
B. Bloqueia até 04/01/2027 e depois libera sozinho, como a web
C. Bloqueia, e a liberação é ligada pelo servidor (sem nova versão do app)
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [Produto] Inglês e o seletor de idioma entram na v1?

O plano GSD pede PT-BR e EN com seletor ao vivo em Configurações (FOUND-11, SETT-04). O app atual é em PT-BR, com traduções só em alguns módulos (onboarding, WhatsApp) e sem seletor de idioma, então isso seria além da paridade.

A. Sim: PT-BR e EN completos, com seletor em Configurações, como diz o plano GSD
B. Só a estrutura de tradução (textos em arquivos ARB) com PT-BR; EN e seletor depois
C. PT-BR e EN, seguindo o idioma do aparelho, sem seletor
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Produto] Como fica o Garmin no app?

O plano GSD só trata do login com Garmin no Android (AUTH-10); não há requisito de conexão Garmin como integração. O app atual permite conectar e desconectar o Garmin nas integrações, e o backlog tem "Garmin: conexão e sincronização" (item 8). A sincronização das atividades é feita pelo backend.

A. Login com Garmin só no Android, e conectar/desconectar Garmin em Integrações nas duas plataformas (paridade com a web)
B. Login com Garmin só no Android, sem cartão de Garmin em Integrações
C. Conectar/desconectar Garmin nas duas plataformas, sem login com Garmin
D. Not yet defined
X. Other (please specify)

[Answer]: X. nao existe essa diferenca tanto android como ios tem todos os tipos de login strava, garmin e google

## Q6. [Desenvolvimento] De onde vêm as atividades das telas de Treino (dashboard, semana, histórico)?

No app atual o módulo de treino chama a API do Strava direto do navegador. O plano GSD pede que a lista de atividades venha do `runmid-api` (STRV-08). O backend não pode mudar além das duas exceções combinadas (Sign in with Apple e compras nativas), então, se o `runmid-api` não tiver essa listagem pronta, o app precisa de outro caminho.

A. Do `runmid-api`, que já tem os endpoints de atividades (confirmar na fase de design)
B. Direto da API do Strava, como a web faz hoje
C. Do `runmid-api` quando existir; senão, direto do Strava
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q7. [Desenvolvimento] Quais as versões mínimas de iOS e Android?

O plano GSD não fixa a versão mínima. O Health Connect exige Android 9 (API 28) ou mais, e o binário Flutter substitui o app Capacitor no mesmo cadastro das lojas, então baixar o mínimo pode deixar usuários atuais sem atualização.

A. iOS 15 e Android 9 (API 28)
B. iOS 16 e Android 10 (API 29)
C. As mesmas versões mínimas do app Capacitor que está nas lojas hoje
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q8. [Operação] Quais números liberam cada degrau do rollout (Internal → 20% → 100%)?

O plano GSD diz o que olhar em cada degrau (sessões sem crash, sucesso de login, reconexão do Strava), mas não diz o valor mínimo para avançar. Sem esses números, a decisão de subir de 20% para 100% não tem critério de passa/não passa.

A. Sessões sem crash ≥ 99,5%, sucesso de login ≥ 98%, reconexão do Strava ≥ 95%
B. Sessões sem crash ≥ 99%, sucesso de login ≥ 95%, reconexão do Strava ≥ 90%
C. Não iguais ou piores que o app Capacitor no mesmo período
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q9. [Produto] O login com Apple continua no iOS, além de Google, Strava e Garmin?

Na Q5 você disse que Android e iOS têm os mesmos logins: Strava, Garmin e Google. O registro de restrições (C-R2) e o plano GSD (AUTH-03) dizem que a App Store exige Sign in with Apple em apps que oferecem login com Google, e o endpoint de Apple é uma das duas mudanças de backend permitidas (C-T1).

A. Sim: iOS tem Google, Strava, Garmin e Apple; Android tem Google, Strava e Garmin
B. Não: as duas plataformas têm só Google, Strava e Garmin, sem Apple
C. Apple nas duas plataformas, junto com Google, Strava e Garmin
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q10. [Produto] O Garmin também aparece em Integrações para conectar e desconectar?

O app atual tem o cartão do Garmin em Integrações, além do login. Pela paridade, o Flutter teria os dois nas duas plataformas.

A. Sim: login com Garmin e cartão do Garmin em Integrações, nas duas plataformas
B. Só o login com Garmin; sem cartão em Integrações
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Chat (Q1): projetos, pastas e anexos de imagem entram na v1, com paridade com a web (corrige o CHAT-09 do plano GSD).
- Lista de espera (Q2): fica só na landing web; o app não tem tela de lista de espera.
- Lançamento (Q3): o app não bloqueia o login; ele fica aberto desde a primeira versão nas lojas.
- Idioma (Q4): PT-BR e EN completos, com seletor em Configurações, como o plano GSD pede.
- Logins (Q5, Q9): Google, Strava e Garmin nas duas plataformas, e Apple também no iOS (corrige o AUTH-08/AUTH-10 do plano GSD, que tirava o Garmin do iOS).
- Garmin em Integrações (Q10): cartão para conectar e desconectar, nas duas plataformas.
- Atividades de Treino (Q6): vêm do `runmid-api` (a existência dos endpoints é confirmada na fase de design).
- Versões mínimas (Q7): iOS 15 e Android 9 (API 28).
- Rollout (Q8): cada degrau avança quando sessões sem crash, sucesso de login e reconexão do Strava estão iguais ou melhores que as do app Capacitor no mesmo período.

- Looks correct
- Request changes

[Answer]: Looks correct
