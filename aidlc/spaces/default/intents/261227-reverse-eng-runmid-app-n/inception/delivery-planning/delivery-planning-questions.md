# Perguntas — Delivery Planning

Esta etapa decide a ordem em que as 14 unidades de trabalho (`unit-of-work.md`) são construídas. Um **Bolt** é uma passada de construção sobre uma ou mais unidades que termina em algo que roda. O grafo de dependências (`unit-of-work-dependency.md`) diz quais ordens são possíveis; aqui escolhemos uma delas.

Já decidido e não perguntado de novo:
- A U1 (u1-esqueleto) é o walking skeleton, a primeira fatia que roda de ponta a ponta (abrir o app, entrar com Google, trocar uma mensagem com o coach), e vem primeiro (`team.md` e `project.md`, Walking Skeleton; Units Generation Q3).
- A construção anda uma unidade por vez, em série (estado do workflow: unit-major, serial).
- Como o Team Formation não rodou (escopo mvp), todos os Bolts ficam com o agente desenvolvedor (IA), com você revisando.

## Q1. [Produto] O que vem logo depois da U1?

Depois do esqueleto, as unidades livres são U2 (login completo), U6 (integrações), U9 (plano e triagem), U10 (eventos) e U12 (assinatura e consumo); U7 (onboarding), U8 (chat) e U11 (atividades) esperam a U6.

A. Riscos primeiro: login completo com Strava/Garmin/Apple (U2), integrações (U6) e compras nativas (U12), que dependem de coisas fora do app (lojas, provedores OAuth, domínio)
B. Jornada do corredor: na ordem em que ele usa o app (login U2 → integrações U6 → onboarding U7 → chat U8 → plano U9 → treino U11 → eventos U10 → assinatura U12 → conta U13)
C. Valor primeiro: as telas mais usadas (chat U8, plano U9) o quanto antes, deixando login extra e compras para depois
D. Misto: riscos de integração externa cedo (U2, U6, U12), e o resto na ordem da jornada
X. Other (please specify)

[Answer]: A. Riscos primeiro

## Q2. [Produto] O que mais preocupa nesta construção?

Isso ajuda a puxar para o começo o que pode dar errado.

A. Retornos de login e conexão: o Google volta por `runmind://` sem `state`, e Strava/Garmin dependem dos Universal Links/App Links em `runmind.com.br`
B. Compras nativas: validação no `runmid-api` (U4), fila de compras e os product IDs das lojas
C. Aprovação nas lojas: Sign in with Apple, privacidade, exclusão de conta e notas de revisão
D. Paridade do chat: blocos da resposta, projetos e anexos iguais aos da web
X. Other (please specify)

[Answer]: A. Retornos de login e conexão

## Q3. [Entrega] Usamos uma pontuação formal para ordenar?

WSJF (Weighted Shortest Job First) é uma nota por Bolt: (valor + urgência + redução de risco) dividido pelo tamanho; a maior nota vai primeiro.

A. Não: a ordem é justificada por escrito, sem nota
B. WSJF leve, com pesos iguais para valor, urgência e risco
C. WSJF com peso maior em redução de risco
X. Other (please specify)

[Answer]: A. Não: a ordem é justificada por escrito, sem nota

## Q4. [Entrega] Qual o tamanho de um Bolt?

A. Um Bolt por unidade (14 Bolts)
B. Juntar unidades pequenas e vizinhas num Bolt só (por exemplo U3 com U2, U4 com U12, U5 com U6), e o resto uma por Bolt
C. Fatias finas que cortam várias unidades (por exemplo "Strava de ponta a ponta": U2 + U5 + U6 + U11)
X. Other (please specify)

[Answer]: A. Um Bolt por unidade (14 Bolts)

## Q5. [Entrega] Quando entram as unidades de backend (U3 API Apple, U4 API compras) e da web (U5 arquivos de associação)?

Elas não dependem do app e precisam estar no ar antes da janela de rollout, quando o backend fica congelado (C-O2).

A. Logo depois da U1, antes das telas que as usam
B. Cada uma logo antes da unidade de app que a usa: U3 e U5 antes da U2, U4 antes da U12
C. Todas no fim, antes da U14 (publicação), com as telas testadas só com dublês até lá
X. Other (please specify)

[Answer]: A. Logo depois da U1, antes das telas que as usam

## Q6. [Entrega] As unidades seguem em série ou algumas podem andar juntas?

Hoje está em série: cada unidade passa por todas as etapas de construção antes da próxima começar. A alternativa é rodar a mesma etapa para várias unidades independentes de uma vez.

A. Em série, uma unidade por vez (como está)
B. Depois da U1, rodar as unidades independentes juntas, etapa por etapa
X. Other (please specify)

[Answer]: B. Depois da U1, rodar as unidades independentes juntas, etapa por etapa

## Q7. [Entrega] Os itens externos que ainda faltam: quem resolve e quando?

Itens em aberto (Contract Design): Team ID da Apple e SHA-256 da chave de assinatura do Play (U5); `redirect_uri` do Garmin registrado no portal (U2, U6); lista dos product IDs por plataforma (U4, U12); conta de serviço da Google Play Developer API e tópico do Pub/Sub (U4); client ID do Strava de produção, que diverge entre `cloudbuild.yaml` (263776) e `scripts/deploy.sh` (165299) (U2, U6).

A. Eu (mantenedor) resolvo cada item antes do Bolt que precisa dele; até lá o Bolt usa dublês
B. Resolvo tudo antes de começar a construção
C. Os Bolts seguem com dublês, e os itens só são exigidos antes da U14 (publicação)
X. Other (please specify)

[Answer]: A. Eu (mantenedor) resolvo cada item antes do Bolt que precisa dele; até lá o Bolt usa dublês

## Q8. [Qualidade] Como verificar cada unidade concluída?

Um único comando roda ao fim de cada unidade. As unidades ficam em três repositórios: `runmind-app-flutter` (Flutter, teste antes da lógica, piso de 60% de cobertura), `runmid-api` (Go, `make test`) e `runmid-app` (web, sem testes, `npm run lint`). O script de cobertura de 60% ainda não existe no código novo: ele nasce na U1.

A. Um script `scripts/verify.sh` no `runmind-app-flutter`, criado na U1, que roda `flutter analyze`, `flutter test --coverage` e a checagem dos 60%; mais `make test` no `runmid-api` e `npm run lint` na web, numa linha só
B. Só o app Flutter: `flutter analyze` e `flutter test` no `runmind-app-flutter`
C. Deixar para escolher na primeira verificação, quando o script da U1 existir
X. Other (please specify)

[Answer]: B. Só o app Flutter: `flutter analyze` e `flutter test` no `runmind-app-flutter`

## Q9. [Qualidade] Na verificação só do Flutter, entra a checagem dos 60% e o que acontece com U3, U4 e U5?

Na Q8 você escolheu verificar só o app Flutter. Duas coisas ficam de fora desse comando: a checagem do piso de 60% de cobertura, que o time exige no app (`team.md`, Testing Posture), e as unidades de outros repositórios. Pela Q5, U3 e U4 (`runmid-api`, Go) e U5 (web) vêm logo depois da U1, e a verificação delas rodaria o comando do Flutter, que não testa nada delas.

A. Flutter com cobertura (`flutter analyze`, `flutter test --coverage` e a checagem dos 60%, pelo script que a U1 cria); U3 e U4 têm o `make test` do `runmid-api` rodado no Build and Test, e a U5 é conferida à mão
B. Como escolhido na Q8, sem a checagem dos 60% no comando (ela roda só no script antes da tag); U3, U4 e U5 conferidas no Build and Test
C. Trocar para a opção A da Q8: um comando que também roda `make test` no `runmid-api` e `npm run lint` na web
X. Other (please specify)

[Answer]: A. Flutter com cobertura (`flutter analyze`, `flutter test --coverage` e a checagem dos 60%, pelo script que a U1 cria); U3 e U4 têm o `make test` do `runmid-api` rodado no Build and Test, e a U5 é conferida à mão

## Consolidated Summary Confirmation

- Depois da U1 (esqueleto), riscos primeiro: login completo (U2), integrações (U6) e compras nativas (U12) cedo [Q1].
- A maior preocupação são os retornos de login e conexão (Google por `runmind://` sem `state`; Universal Links/App Links de Strava e Garmin) [Q2].
- Sem nota WSJF: a ordem é justificada por escrito [Q3].
- Um Bolt por unidade: 14 Bolts [Q4].
- U3 (API Apple), U4 (API compras) e U5 (web) logo depois da U1, antes das telas que as usam [Q5].
- Depois da U1, as unidades independentes andam juntas, etapa por etapa (construção registrada como stage-major com execução em paralelo) [Q6].
- Itens externos: o mantenedor resolve cada um antes do Bolt que precisa dele; até lá, dublês [Q7].
- Verificação de cada unidade: só o app Flutter, com cobertura (`flutter analyze`, `flutter test --coverage` e os 60% pelo script da U1); U3/U4 com `make test` no Build and Test; U5 conferida à mão [Q8, Q9].
- Todos os Bolts ficam com o agente desenvolvedor (IA), com você revisando (Team Formation não rodou no mvp).

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
