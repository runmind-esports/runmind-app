# Perguntas — Functional Design da U1 (u1-esqueleto)

A U1 é o walking skeleton: abrir o app, entrar com Google e trocar uma mensagem com o coach, sobre a base (AppShell, DesignSystem, AppPreferences, Session, NetworkCore, ProviderReturns). As etapas anteriores já decidiram quase tudo (`unit-of-work.md`, `contract-summary.md`, `components.md`). Ficam só estes pontos, que mudam o comportamento das telas desta unidade.

## Q1. [Produto] Como fica a tela de login (L1) na U1, antes de a U2 trazer Strava, Garmin e Apple?

A. Só o botão "Entrar com Google"; os outros aparecem quando a U2 chegar
B. Todos os botões da plataforma, com os de Strava, Garmin e Apple desativados e o texto "Em breve"
C. Todos os botões, e tocar num que ainda não funciona mostra a L6 ("Não foi possível entrar com <provedor>")
X. Other (please specify)

[Answer]: A. Só o botão "Entrar com Google"; os outros aparecem quando a U2 chegar

## Q2. [Produto] O que o menu lateral e as abas de Configurações mostram antes de as outras unidades preencherem suas telas?

As rotas de Plano, Treino, Eventos e das abas Integrações, Planos, Consumo e Conta ficam reservadas desde a U1 (contrato 6, `AppRoutes`).

A. Os itens aparecem e abrem uma tela "Em breve" com voltar para o chat
B. Os itens ficam escondidos até a unidade dona registrar a tela; o menu da U1 mostra só Chat
C. Os itens aparecem desativados, com o texto "Em breve"
X. Other (please specify)

[Answer]: A. Os itens aparecem e abrem uma tela "Em breve" com voltar para o chat

## Q3. [Produto] No chat mínimo da U1, para qual conversa vai a mensagem?

A lista de conversas, abrir uma conversa e criar uma nova são da U8.

A. Cada abertura do app começa uma conversa nova; as mensagens seguintes da mesma abertura vão para ela
B. Continua a conversa mais recente do corredor (a primeira da lista do servidor); sem nenhuma, cria uma
C. Sempre uma conversa nova a cada mensagem
X. Other (please specify)

[Answer]: A. Cada abertura do app começa uma conversa nova; as mensagens seguintes da mesma abertura vão para ela

## Q4. [Produto] Quando a sessão acaba sozinha (a renovação falhou), o que o corredor vê ao voltar para o login?

O design diz "volta para L1 sem mensagem de erro técnico" (`mockups.md`); o componente Session publica "sessão encerrada" (`components.md`).

A. A L1 com uma faixa curta: "Sua sessão terminou. Entre de novo."
B. A L1 sem nenhuma mensagem
X. Other (please specify)

[Answer]: A. A L1 com uma faixa curta: "Sua sessão terminou. Entre de novo."

## Q5. [Desenvolvimento] O que vai junto com um erro enviado ao Sentry para identificar o corredor?

Os tokens nunca vão (NFR2). A dúvida é o identificador do usuário, por causa da LGPD.

A. Só o `sub` do JWT (identificador opaco), sem nome, e-mail ou username
B. Nada que identifique o usuário; só versão, build, sabor e aparelho
C. `sub` e `username`
X. Other (please specify)

[Answer]: A. Só o `sub` do JWT (identificador opaco), sem nome, e-mail ou username

## Q6. [Produto] Depois de um HTTP 426, a tela de atualização obrigatória (M1) continua ao reabrir o app?

A. Sim: o app guarda a versão mínima que o servidor pediu e mostra a M1 direto ao abrir, até a versão instalada ser igual ou maior
B. Não: ao reabrir, o app tenta de novo e só mostra a M1 quando uma chamada receber 426 outra vez
X. Other (please specify)

[Answer]: A. Sim: o app guarda a versão mínima que o servidor pediu e mostra a M1 direto ao abrir, até a versão instalada ser igual ou maior

## Consolidated Summary Confirmation

- L1 na U1 mostra só "Entrar com Google"; Strava, Garmin e Apple chegam com a U2 [Q1].
- Menu lateral e abas de Configurações mostram todos os itens; os que ainda não têm tela abrem "Em breve", com voltar para o chat [Q2].
- O chat mínimo começa uma conversa nova a cada abertura do app; as mensagens seguintes da mesma abertura vão para ela [Q3].
- Sessão encerrada sozinha leva à L1 com a faixa "Sua sessão terminou. Entre de novo." [Q4].
- Erros no Sentry levam só o `sub` do JWT, mais versão, build, sabor e aparelho; nunca tokens, nome, e-mail ou username [Q5].
- Depois de um 426, o app guarda a versão mínima e abre direto na M1 até a versão instalada alcançá-la [Q6].

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
