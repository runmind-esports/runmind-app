# Feasibility & Constraints — Perguntas

Base: `aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/intent-capture/intent-statement.md` (reescrita do app RunMind em Flutter, paridade, aceite nas duas lojas, rollout 100%) e o plano GSD do runmind-app-flutter (`.planning/ROADMAP.md`).

## Q1. [Produto] Quando o plano GSD e o app atual divergirem, qual vale?

A paridade (tudo o que já existe no app) é a meta, e o plano GSD é a spec. Se o plano GSD omitir uma tela ou funcionalidade que o app atual tem, ou descrever diferente, preciso de uma regra.

A. O app atual vale (paridade); o plano GSD é corrigido para incluir o que faltar
B. O plano GSD vale; o que ele não lista fica fora
C. Decidir caso a caso, comigo perguntando quando aparecer
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Produto] O que acontece com o app atual (Next.js + Capacitor) nas lojas depois do rollout?

A. É substituído: o binário Flutter assume o mesmo app nas lojas (`com.br.runmind.app`) e, chegando a 100%, o app Capacitor deixa de existir
B. Convive por um tempo depois dos 100% (diga quanto)
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [Arquitetura] A primeira versão muda o backend? (Sign in with Apple e compras no app)

O plano GSD trata o backend como congelado, com duas exceções: um endpoint de Sign in with Apple (exigido pela Apple para apps que oferecem login Google, Guideline 4.8) e a validação de compras nativas no `runmid-api` (substituindo o RevenueCat). O app atual não tem Sign in with Apple. Isso afeta o critério "aceito nas lojas".

A. Sim, as duas exceções entram na primeira versão e são as únicas mudanças de backend
B. Só Sign in with Apple entra; as compras continuam pelo RevenueCat
C. Nenhuma: backend totalmente congelado (diga como a App Store será atendida)
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [Arquitetura] Estes são os sistemas com que o app Flutter precisa integrar?

Lista tirada do plano GSD e do código atual: os 4 serviços no Cloud Run (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`); login Google, Strava e Garmin (e Apple no iOS); sincronização de atividades Strava e Garmin; Apple HealthKit e Health Connect (Android); compras nas lojas (App Store e Google Play); WhatsApp (vínculo de dispositivo).

A. Sim, a lista está completa
B. Falta ou sobra algo (diga o quê)
X. Other (please specify)

[Answer]: A

## Q5. [Compliance] Quais exigências regulatórias e de loja valem?

O app lida com dados de saúde e de treino de usuários brasileiros. As lojas exigem URL de política de privacidade e, na App Store, um fluxo de exclusão de conta.

A. LGPD + exigências das lojas; as páginas legais continuam na web e o app aponta para elas
B. A, e mais alguma (diga qual)
C. Not identified
X. Other (please specify)

[Answer]: A

## Q6. [Desenvolvimento] Quem vai construir, e com que experiência em Flutter?

A. Você, sozinho, com apoio de agentes de IA; já tem experiência com Flutter/Dart
B. Você, sozinho, com apoio de agentes de IA; ainda aprendendo Flutter/Dart
C. Mais pessoas (diga quem)
X. Other (please specify)

[Answer]: A

## Q7. [Operação] Onde roda a infraestrutura usada pelo app?

O CLAUDE.md e a memória do projeto apontam Google Cloud Run (`us-central1`, projeto `runmind-483617`), sem AWS.

A. Só Google Cloud (Cloud Run); nenhum serviço AWS
B. Google Cloud e mais algum provedor (diga qual)
X. Other (please specify)

[Answer]: A

## Q8. [Entrega] Há limite de orçamento ou bloqueios conhecidos?

O plano GSD já lista bloqueios: hospedar Universal/App Links em `runmind.com.br` (necessário para o retorno do OAuth do Strava e do Garmin no app) e o congelamento do backend durante o rollout.

A. Sem limite de orçamento além das contas de loja; os bloqueios são os do plano GSD
B. Há limite de orçamento (diga qual) e/ou outros bloqueios (diga quais)
C. None
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Divergência GSD x app atual (Q1): o app atual vale; o plano GSD é corrigido para incluir o que faltar.
- App atual nas lojas (Q2): o binário Flutter substitui o app Capacitor no mesmo app das lojas (`com.br.runmind.app`); em 100%, o Capacitor deixa de existir.
- Backend (Q3): só duas mudanças entram na primeira versão: o endpoint de Sign in with Apple e a validação de compras nativas no `runmid-api` (no lugar do RevenueCat).
- Integrações (Q4): os 4 serviços Cloud Run, login Google/Strava/Garmin (+Apple no iOS), sync Strava e Garmin, HealthKit e Health Connect, compras nas lojas e WhatsApp. A lista está completa.
- Compliance (Q5): LGPD + exigências das lojas; as páginas legais continuam na web e o app aponta para elas.
- Time (Q6): você, sozinho, com agentes de IA, já experiente em Flutter/Dart.
- Infra (Q7): só Google Cloud (Cloud Run), sem AWS.
- Orçamento e bloqueios (Q8): sem limite além das contas de loja; os bloqueios são os do plano GSD (Universal/App Links em `runmind.com.br`, congelamento do backend no rollout).

- Looks correct
- Request changes

[Answer]: Looks correct
