# Personas — app RunMind em Flutter

Fontes: `inception/requirements-analysis/requirements.md`, `aidlc/spaces/default/codekb/runmid-app/business-overview.md` (públicos e jornada do corredor), `inception/practices-discovery/team-practices.md` (fluxo de build e rollout) e as respostas Q1 e Q2 de `user-stories-questions.md`.

## P1 — Corredor

- **Papel:** usuário final do app. Corredor brasileiro que quer treino personalizado sem pagar um treinador humano.
- **Objetivos:**
  - Ter um plano de treino da semana adequado ao seu nível e objetivo.
  - Tirar dúvidas com o coach a qualquer hora pelo chat.
  - Ver as corridas que fez e como evolui, sem digitar nada (Strava, Saúde, Garmin).
- **Dores:**
  - Coaching humano é caro; planilhas são genéricas.
  - O app atual (Capacitor) é lento e falha nas integrações nativas (Saúde, compras).
  - Perder o acesso ou a assinatura ao trocar de app.
- **Familiaridade com tecnologia:** média. Usa Strava ou um relógio, mas não quer configurar nada.
- **Frequência:** diária a algumas vezes por semana, quase sempre no celular.
- **Situações que mudam as regras** (Q1: uma persona só; as situações ficam nos critérios de aceite):
  - **Novo:** conta sem perfil de treino; passa pelo onboarding.
  - **Gratuito:** tem limite diário no chat e vê o convite para assinar.
  - **Assinante:** tier pago vindo do `runmid-api`; não vê paywall.
  - **Vindo do app Capacitor:** sem sessão salva no app novo; vê o aviso de reescrita uma vez e tem a assinatura restaurada sozinha.
  - **Em inglês:** interface em EN, conteúdo do servidor em português (Q6).

## P2 — Mantenedor do app

- **Papel:** quem constrói, builda, envia às lojas e promove o rollout (hoje, o fundador; Q2).
- **Objetivos:**
  - Publicar o app Flutter no mesmo cadastro `com.br.runmind.app` sem quebrar quem já usa o app.
  - Saber em cada degrau do rollout se o app novo está igual ou melhor que o antigo.
  - Ter falhas visíveis no Sentry antes que o corredor reclame.
- **Dores:**
  - Sem CI para o app: tudo depende do script local e da disciplina da tag.
  - App de loja não volta versão; um erro só se corrige para frente.
  - Backend congelado durante o rollout.
- **Familiaridade com tecnologia:** alta.
- **Frequência:** a cada versão e diariamente durante o rollout.

## Relação e prioridade

- P1 é a persona primária: 11 das 13 histórias são dela, e o sucesso da reescrita é a paridade que ela sente.
- P2 é secundária e habilitadora: as histórias dela (US1.1, US12.1) são pré-condição técnica e de loja para as de P1 chegarem ao corredor.
