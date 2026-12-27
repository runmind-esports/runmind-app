# Decisões de arquitetura — Domain Design

Registro das decisões que dão forma a `components.md`. Entradas: `requirements.md`, `stories.md`, `codekb/runmid-app/architecture.md`, `component-inventory.md`, `team-practices.md` e as respostas Q1–Q8 de `domain-design-questions.md`. Data de todas: 2026-12-27.

## ADR-001: Um bloco por capacidade, com base comum

### Status
Accepted

### Context
A web organiza o corredor em módulos por capacidade (`auth`, `chat`, `my-group`, `training`, `settings`…), e o plano GSD do Flutter segue o mesmo caminho. O time exige um walking skeleton por capacidade (team-practices) e testes de lógica antes da implementação.

### Decision
Um componente por capacidade (Login, Onboarding, Chat, Events, TrainingPlan, Triage, Activities, Integrations, Subscription, Consumption, Account, WhatsApp), cada um com seus dados, estado e telas, sobre uma base comum: AppShell, DesignSystem, AppPreferences, Session, NetworkCore e ProviderReturns [Q1].

### Consequences
- Positivo: cada capacidade ganha seu walking skeleton e seus testes sem tocar nas outras; o mapeamento com a web fica direto, o que ajuda a provar paridade.
- Negativo: AppShell conhece todos os blocos de tela (é o compositor); mudanças de navegação tocam nele.
- Segurança: dados sensíveis (tokens, relato de dor) ficam em blocos próprios, o que facilita revisar onde eles passam.

### Alternatives Rejected
- Camadas horizontais (dados, domínio, telas): uma capacidade espalha-se por três lugares e o walking skeleton por capacidade fica difícil.
- Poucos blocos grandes (Conta e acesso, Treino, Coach, Loja): blocos com várias razões para mudar e testes mais largos.

## ADR-002: Um único dono para os retornos dos provedores

### Status
Accepted

### Context
O Google volta por `runmind://` (emitido pelo backend); Strava e Garmin voltam por Universal Link/App Link. Login e conexão do Strava usam o mesmo grant e o mesmo callback (FR8.1), então o mesmo link pode ser de um login ou de uma conexão. Strava usa `state` e Garmin usa PKCE.

### Decision
O bloco ProviderReturns escuta todos os links de volta. Quem abre um fluxo (Login ou Integrations) registra antes um fluxo pendente; o retorno só é entregue se casar pelo `state` e dentro de 5 minutos [Q2].

### Consequences
- Positivo: não há dois ouvintes disputando o mesmo link; o 5 minutos de FR2.5 tem um só lugar.
- Negativo: um bloco a mais, e Login e Integrations dependem dele de forma assíncrona.
- Segurança: retorno sem fluxo pendente ou com `state` diferente é descartado, o que barra links forjados; o verificador PKCE e os códigos não vão para log.

### Alternatives Rejected
- Cada fluxo escuta os próprios links: os dois recebem o mesmo link do Strava e precisam decidir de quem é.
- Login dono de tudo: Integrations passaria a depender do Login para conectar, misturando duas capacidades.

## ADR-003: Retornos de Strava e Garmin nos mesmos caminhos da web

### Status
Accepted

### Context
Os `redirect_uri` cadastrados no Strava e no Garmin, e aceitos pelo `runmid-api`, são `https://runmind.com.br/auth/strava/callback` e `/auth/garmin/callback`. O backend está congelado, com só duas exceções (C-T1).

### Decision
O app reivindica esses mesmos caminhos no `apple-app-site-association` e no `assetlinks.json` de `runmind.com.br` e `staging.runmind.com.br` [Q3].

### Consequences
- Positivo: nenhuma mudança de backend nem de cadastro nos provedores; sem o app instalado, a página web segue funcionando.
- Negativo: os arquivos de associação são uma mudança na web (`runmid-app`) e precisam ir junto com a primeira versão nas lojas.
- Segurança: o domínio associado garante que só o app assinado abre esses links.

### Alternatives Rejected
- Caminhos novos só do app (`/app/auth/...`): exigem outro `redirect_uri` no `runmid-api`, uma mudança de backend fora das exceções.

## ADR-004: Lista de atividades no `runmid-api`, detalhe no Strava

### Status
Accepted

### Context
O `runmid-api` tem `GET /api/v1/strava/activities` (lista paginada) e `GET /api/v1/strava/access-token`, mas não tem detalhe de atividade (parciais, zonas de FC). A web lê o detalhe direto na API do Strava. FR7.2 dizia que tudo vem do `runmid-api`.

### Decision
Activities lê a lista do `runmid-api` e o detalhe da API v3 do Strava com o token curto do `runmid-api`, pedido na hora e mantido só em memória. FR7.2 é corrigido para dizer isso [Q4].

### Consequences
- Positivo: a tela de detalhe mantém a paridade com a web sem mudar o backend.
- Negativo: duas fontes para a mesma capacidade, e uma dependência direta do Strava no app.
- Segurança: o app nunca tem o `client_secret`; o token curto não é gravado no aparelho nem vai para log.

### Alternatives Rejected
- Só `runmid-api`: o detalhe perde parciais e zonas (perde paridade).
- Tudo no Strava direto: abandona a lista paginada do servidor e repete o que a web faz sem ganho.

## ADR-005: Assinatura e Consumo em blocos separados

### Status
Accepted

### Context
Compra, validação e tier ficam no `runmid-api` (a validação é a segunda exceção de backend, C-T1); o saldo de RunPoints vem do `chat-agent` (`/mana/status`).

### Decision
Subscription cuida de produtos da loja, compra, restauração, tier, código promocional e "Gerenciar assinatura"; Consumption cuida do saldo e do gráfico de RunPoints [Q5].

### Consequences
- Positivo: cada bloco fala com um servidor e muda por razões próprias.
- Negativo: duas abas de Configurações e dois blocos para coisas que o corredor vê como "meu plano".
- Segurança: o tier vem sempre do servidor; o app não guarda direito de acesso próprio (FR9.3).

### Alternatives Rejected
- Um bloco só: mistura dois servidores e dois ritmos de mudança.
- Tier na Session: a sessão passaria a depender de compras, e tier não é dado de autenticação.

## ADR-006: Triagem como bloco próprio

### Status
Accepted

### Context
O relato de dor acontece num dia do plano, mas tem aviso clínico fixo, envio próprio (`POST /api/v1/corredor/triage`), pausa do treino quando grave, e o texto é dado sensível (LGPD).

### Decision
Triage é um componente próprio, aberto pelo TrainingPlan a partir de um dia [Q6].

### Consequences
- Positivo: o dado sensível e a regra clínica ficam num lugar só, fáceis de revisar e testar.
- Negativo: um bloco a mais para um fluxo curto.
- Segurança e LGPD: o texto não vai para log nem Sentry e não fica no aparelho depois do envio.

### Alternatives Rejected
- Dentro do TrainingPlan: mistura dado sensível com o plano, que muda por outras razões.

## ADR-007: Saúde (HealthKit e Health Connect) fora da v1

### Status
Accepted

### Context
FR8.2 pedia a leitura de Saúde no aparelho, mas o `runmid-api` não tem endpoint para receber esses dados: o que existe é o OAuth do Google Health da web, lido no servidor. O backend está congelado com duas exceções, e o coach não veria os dados lidos.

### Decision
A leitura de Saúde sai da v1; ficam Strava e Garmin [Q7]. Corrige FR8.2, a parte de Saúde de FR3.3 e FR8.4, NFR3, AC8.1.2 e AC8.1.3.

### Consequences
- Positivo: sem dado de saúde no app, sem declarações de Saúde nas lojas e sem permissões sensíveis, o que reduz o risco de revisão e de LGPD.
- Negativo: o app nativo não usa uma das motivações da reescrita (Health nativo) na v1.
- Neutro: as declarações de Saúde de FR12.1 e a lista de dados de Saúde da política (FR12.2) precisam ser revistas nas etapas seguintes.

### Alternatives Rejected
- Dados só no aparelho: lê dados sensíveis sem que o coach os use.
- Android pelo Google Health da web, iOS só local: comportamentos diferentes por plataforma para um dado que ninguém consome.
- Terceira exceção de backend: muda a regra de backend congelado.

## ADR-008: Sem migração do app Capacitor

### Status
Accepted

### Context
O aviso "RunMind foi reescrito — entre novamente" (W14, FR2.8) e a restauração automática no primeiro login (FR9.4) eram para quem vem do Capacitor. O mantenedor informou que ainda não há usuários: o lançamento vem depois [Q8].

### Decision
Não há bloco nem fluxo de migração: saem W14 (FR2.8, AC2.1.6) e a restauração automática do primeiro login (parte de FR9.4 e AC9.1.3). "Restaurar compras" manual fica, porque as lojas exigem.

### Consequences
- Positivo: um fluxo a menos e nenhuma tentativa de ler dados da WebView antiga.
- Negativo: o critério de rollout que compara com o app Capacitor (NFR7, AC12.1.3) e o desligamento do RevenueCat (FR12.4) perdem a referência e precisam ser revistos em NFR Requirements.
- Neutro: o número de build continua acima do último build Capacitor no mesmo cadastro (FR1.2).

### Alternatives Rejected
- Aviso para todos na primeira abertura: confundiria quem é novo, e não há quem migre.
- Procurar rastro do Capacitor no aparelho: esforço sem usuários para encontrar.

## ADR-009: Session dona da renovação; NetworkCore depende dela; reautenticação no Login

### Status
Accepted

### Context
A renovação grava tokens novos, e sair precisa cancelar as requisições em curso. Se a Session chamasse o NetworkCore e o NetworkCore chamasse a Session, haveria um ciclo. A reautenticação (`REAUTH_REQUIRED`) precisa rodar um login novo e retomar a ação.

### Decision
Session guarda os tokens, faz a renovação única no `cara-cracha` com o próprio cliente e publica o encerramento da sessão. NetworkCore depende da Session (token, renovação e aviso para cancelar). A reautenticação fica no Login, que Account e WhatsApp chamam.

### Consequences
- Positivo: grafo sem ciclo; a regra "10 × 401 → 1 refresh" fica num único lugar e é testável antes da implementação.
- Negativo: a Session tem um cliente HTTP próprio, só para a renovação.
- Segurança: tokens só no Keychain/Keystore e nunca em URL, log ou Sentry; o refresh nunca roda duas vezes em paralelo.

### Alternatives Rejected
- Renovação no NetworkCore: o NetworkCore gravaria tokens, e sair criaria um ciclo com a Session.
- Reautenticação na Session: a Session passaria a depender dos provedores de login.

## ADR-010: Preferências do aparelho em bloco próprio

### Status
Accepted

### Context
O tema (Sistema, Claro, Escuro) e o idioma (PT-BR, EN) são aplicados pelo AppShell e escolhidos na aba Conta. O AppShell compõe a aba Conta.

### Decision
AppPreferences guarda e publica tema e idioma; AppShell e Account dependem dele.

### Consequences
- Positivo: sem ciclo AppShell ↔ Account; a troca de idioma é imediata (FR10.1).
- Negativo: um bloco pequeno a mais.

### Alternatives Rejected
- Preferências dentro do AppShell: a aba Conta teria de depender do AppShell, que já depende dela.
- Preferências dentro de Account: o AppShell dependeria de Account só para aplicar o tema.
