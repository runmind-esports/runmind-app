# Domain Design — perguntas

Contexto: blocos de código do app Flutter (não infraestrutura). Entradas: `requirements.md`, `stories.md`, `codekb/runmid-app/architecture.md`, `component-inventory.md`, `team-practices.md`, e uma leitura do `runmid-api` para conferir endpoints (backend congelado, C-T1).

## Q1. [Arquitetura] Como dividir o app em blocos

A web é organizada em módulos por capacidade (`auth`, `chat`, `my-group`, `training`, `settings`…), e o plano GSD do Flutter segue o mesmo caminho. A escolha define onde cada regra e cada entidade mora.

A. Um bloco por capacidade (Sessão, Login, Onboarding, Chat, Eventos, Plano de treino, Triagem, Treino, Integrações, Assinatura, Consumo, Conta, WhatsApp), cada um com seus dados, estado e telas, mais uma base comum (rede, tema, idioma, navegação, componentes visuais) (Recommended: espelha a web e o GSD, e cada capacidade ganha seu walking skeleton)
B. Camadas horizontais compartilhadas (dados, domínio, telas) sem separação por capacidade
C. Poucos blocos grandes (Conta e acesso, Treino, Coach, Loja)
X. Other (please specify)

[Answer]: A

## Q2. [Arquitetura] Quem recebe os retornos dos provedores (links de volta ao app)

O retorno do Google chega pelo esquema `runmind://` emitido pelo backend; Strava e Garmin voltam por Universal Link/App Link em `runmind.com.br`. Login e conexão do Strava usam o mesmo grant e o mesmo callback (FR8.1), então o mesmo link pode ser de um login ou de uma conexão.

A. Um bloco "Retornos" recebe todo link de volta e entrega a quem abriu o fluxo (Login ou Integrações), guardando o `state`/PKCE do fluxo em andamento (Recommended: um único dono evita dois ouvintes disputando o mesmo link)
B. Login e Integrações escutam os próprios links, cada um filtrando o que é seu
C. Login é dono de tudo, e Integrações pedem ao Login para conduzir a conexão
X. Other (please specify)

[Answer]: A

## Q3. [Arquitetura] Endereço dos retornos do Strava e do Garmin

A web já recebe esses retornos em `https://runmind.com.br/auth/strava/callback` e `/auth/garmin/callback`, que são os `redirect_uri` cadastrados nos provedores e aceitos pelo `runmid-api`.

A. O app reivindica esses mesmos caminhos no `apple-app-site-association` e no `assetlinks.json`: com o app instalado o link abre o app; sem ele, a página da web segue funcionando (Recommended: não muda backend nem cadastro nos provedores)
B. Caminhos novos só do app (por exemplo `/app/auth/...`), cadastrados no Strava e no Garmin (exige o `runmid-api` aceitar outro `redirect_uri`, uma mudança de backend fora das exceções)
X. Other (please specify)

[Answer]: A

## Q4. [Arquitetura] De onde vêm as atividades do Treino

O `runmid-api` tem `GET /api/v1/strava/activities` (lista paginada) e `GET /api/v1/strava/access-token`, mas não tem detalhe de atividade (parciais, zonas de FC). A web lê o detalhe direto na API do Strava. O requisito diz que os dados vêm do `runmid-api`, não do Strava direto (FR7.2).

A. Lista pelo `runmid-api`; detalhe pela API do Strava com o token de curta duração que o `runmid-api` entrega (o app nunca tem o `client_secret`). FR7.2 é corrigido para dizer isso (Recommended: mantém a paridade da tela de detalhe sem mudar o backend)
B. Só o que o `runmid-api` entrega: o detalhe mostra as métricas da lista, sem parciais nem zonas (perde paridade com a web)
C. Tudo pela API do Strava direto, como a web
X. Other (please specify)

[Answer]: A

## Q5. [Arquitetura] Assinatura, código promocional e RunPoints

O tier vem do `runmid-api` (`/subscriptions/user/me/tier`), a compra é nativa e validada no `runmid-api`, e o saldo de RunPoints vem do `chat-agent` (`/mana/status`), que também corta o chat no limite.

A. Dois blocos: "Assinatura" (planos da loja, compra, restauração, tier, código promocional, gerenciar assinatura) e "Consumo" (saldo e gráfico de RunPoints) (Recommended: servidores e ritmos de mudança diferentes)
B. Um bloco só, "Assinatura e consumo"
C. O tier fica dentro da Sessão, e o resto em Assinatura
X. Other (please specify)

[Answer]: A

## Q6. [Arquitetura] Relato de dor (triagem) e Plano de treino

O relato de dor acontece num dia do plano, mas tem regras próprias: aviso clínico fixo, envio a `POST /api/v1/corredor/triage`, pausa do treino quando é grave, e é dado sensível (LGPD).

A. Bloco próprio "Triagem", chamado pelo Plano de treino (Recommended: isola o dado sensível e as regras clínicas, como o módulo `triage` da web)
B. Dentro do Plano de treino
X. Other (please specify)

[Answer]: A

## Q7. [Produto] Para onde vão os dados de Saúde

O app lê HealthKit/Health Connect no aparelho (FR8.2), mas o `runmid-api` não tem endpoint para receber esses dados: o que existe é o OAuth do Google Health da web, lido no servidor. O backend está congelado, com só duas exceções (Apple e compras). Hoje o coach não vê dados de Saúde do aparelho.

A. Ficam no aparelho na v1: o app conecta, mostra o estado e usa os dados só em tela; o coach não os vê. O envio ao backend fica para depois do rollout
B. No Android usa o fluxo Google Health da web (lido no servidor); no iOS lê o HealthKit só no aparelho
C. Abrir uma terceira exceção de backend: um endpoint no `runmid-api` para receber os dados de Saúde
D. Tirar a leitura de Saúde da v1 e manter só Strava e Garmin
X. Other (please specify)

[Answer]: D

## Q8. [Produto] Como saber que o corredor veio do app Capacitor

O aviso "RunMind foi reescrito — entre novamente" (W14) e a restauração automática no primeiro login (FR9.4) valem para quem vem do Capacitor. A sessão do Capacitor fica dentro da WebView e o Flutter não consegue lê-la.

A. Mostrar o aviso uma vez a toda primeira abertura sem sessão, com um texto que serve também a quem é novo, e rodar a restauração automática no primeiro login de todo mundo (Recommended: não depende de ler nada do app antigo)
B. Procurar no aparelho um dado que o Capacitor deixa fora da WebView (preferências nativas) e só mostrar o aviso a quem tem esse dado
C. Não mostrar aviso; só restaurar no primeiro login
X. Other (please specify)

[Answer]: X. nao existe usuarios ainda no web, vai ser lancado depois

## Consolidated Summary Confirmation

- Q1: um bloco por capacidade, cada um com dados, estado e telas, mais uma base comum (rede, tema, idioma, navegação, componentes visuais).
- Q2: um bloco "Retornos" recebe todo link de volta (Google por `runmind://`, Strava e Garmin por Universal Link/App Link) e entrega a quem abriu o fluxo, guardando o `state`/PKCE.
- Q3: o app reivindica os mesmos caminhos da web (`/auth/strava/callback`, `/auth/garmin/callback`); nada muda no backend nem nos provedores.
- Q4: a lista de atividades vem do `runmid-api`; o detalhe vem da API do Strava com o token curto do `runmid-api`; o texto do FR7.2 é corrigido.
- Q5: dois blocos, "Assinatura" (loja, compra, restauração, tier, código promocional, gerenciar) e "Consumo" (RunPoints).
- Q6: "Triagem" é um bloco próprio, chamado pelo Plano de treino.
- Q7: a leitura de Saúde (HealthKit/Health Connect) sai da v1; ficam Strava e Garmin. Isso corrige FR8.2, NFR3 e AC8.1.2/AC8.1.3.
- Q8: ainda não há usuários (o lançamento vem depois), então não existe migração do Capacitor: saem o aviso W14 (FR2.8, AC2.1.6) e a restauração automática do primeiro login (parte de FR9.4, AC9.1.3); "Restaurar compras" manual fica.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
