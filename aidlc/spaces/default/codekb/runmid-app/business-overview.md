# Visão Geral de Negócio — runmid-app

## Domínio de Negócio

RunMind é um coach de corrida com inteligência artificial voltado ao corredor amador brasileiro. O produto conecta dados de atividade física (Strava, com integração Google Health também presente no código) e oferece treino personalizado, acompanhamento via chat 24/7 com um agente de IA, e, mais recentemente, um Portal do Treinador para que um Responsável Técnico humano (hoje nomeado no produto, Joelson) supervise e ajuste a orientação automática dada pela IA.

O core value declarado no histórico do projeto (`.planning/PROJECT.md`) é "entregar treinamento de elite acessível ao corredor amador brasileiro — do primeiro cadastro à planilha personalizada em menos de 5 minutos", preenchendo uma lacuna de mercado em que coaching humano profissional é caro e planilhas genéricas não se adaptam ao corredor individual.

## Propósito do Repositório

`runmid-app` é o frontend único (Next.js 14 + React 18 + TypeScript) que serve três públicos distintos a partir da mesma base de código:

1. **Corredor (consumidor final)** — landing page pública, onboarding, chat com a IA ("Kili", conforme texto do produto em `RuleCard`/`TrainerPortal`), tela de treino (dashboard, histórico, semana, workout), integrações (Strava, Google Health, WhatsApp), assinatura/planos e configurações de conta.
2. **Administrador interno** — portal `/portal/*` com papel `admin`: gestão de contas do portal (`portal-accounts`) e códigos promocionais (`portal-promo-codes`).
3. **Treinador/Responsável Técnico** — portal `/portal/trainer` com papel `trainer`: edição de perfis de coaching e regras que alimentam o prompt da IA, atribuição manual de atletas a perfis, e ajustes pessoais (overrides) por atleta.

## Funcionalidade-Chave Hoje

- **Autenticação do consumidor**: login via Google/Strava OAuth (sem senha — ver nota de modelo de autenticação abaixo), tokens JWT com refresh automático.
- **Chat com IA**: conversas persistidas, projetos/pastas, upload de imagem, "mana"/RunPoints (sistema de gamificação de uso).
- **Treino**: dashboard com métricas, histórico de atividades (via Strava), visão semanal, detalhe de workout.
- **Integrações**: Strava (OAuth, atividades, estatísticas), Google Health, dispositivo WhatsApp (vínculo 1 dispositivo), CTA de WhatsApp.
- **Assinatura**: planos, checkout, portal de billing, tier do usuário (free/pro/premium), validação de código promocional.
- **Conta**: exclusão de conta (LGPD, direito ao esquecimento).
- **Portal Admin**: CRUD de contas do portal (admin/trainer), CRUD de códigos promocionais com desconto, duração e limites.
- **Portal Treinador (estado atual, pré-intent)**: CRUD de perfis de coaching (grupos de regras gerais), CRUD de regras por perfil, listagem de atletas com busca, atribuição manual de perfil por atleta (dropdown), criação/edição/exclusão de ajustes pessoais (overrides) por atleta, confirmação de regras pendentes de revisão (`status: 'review' → 'ok'`).

## O Que Esta Intent Adiciona (Gap em Relação ao Código Atual)

A intent "Portal do Treinador" pede quatro capacidades que **não existem em nenhuma forma no código hoje**:

1. **Revisão de classificação automática do corredor** — não há tipo, serviço ou tela de "classificação"; hoje a atribuição de perfil ao atleta é 100% manual via dropdown.
2. **Aprovação de planos de treino de 12 semanas por grupo** — não há conceito de "plano de treino" no domínio `portal-coaching`; `Rule`/`CoachingProfile` são apenas orientações textuais injetadas no prompt da IA, não planos estruturados.
3. **Triagem de sinais clínicos de segurança** — não há nenhuma menção a segurança clínica, saúde, ou sinais de alerta em `src/`.
4. **Fila consolidada de exceções** — não há fila ou agregador de pendências entre os módulos existentes; o mais próximo é o `status: 'review'` em `Rule`, que é local a um perfil/atleta, não uma fila global.

## Usuários/Papéis

- **Corredor** (`runmidApiClient`/`apiClient`, token `runmind_access_token`) — sem senha, login social.
- **Admin do portal** (`portalApiClient`, token `runmind_portal_access_token`, role `admin`) — gestão operacional (contas, promoções).
- **Treinador/Responsável Técnico** (`portalApiClient`, mesmo token, role `trainer`) — supervisão de coaching; é o público desta intent.
