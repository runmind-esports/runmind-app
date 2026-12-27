# Registro de Restrições — Reescrita do app RunMind em Flutter

Entrada: `intent-statement.md`. Respostas desta etapa em `feasibility-questions.md`.

## Técnicas

| ID | Restrição | Origem |
|----|-----------|--------|
| C-T1 | O backend fica como está, com só duas mudanças permitidas: endpoint de Sign in with Apple e validação de compras nativas no `runmid-api`. | Q3 |
| C-T2 | O app integra com os 4 serviços no Cloud Run (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`), login Google/Strava/Garmin (mais Apple no iOS), sync Strava e Garmin, HealthKit, Health Connect, compras App Store/Play e WhatsApp. | Q4 |
| C-T3 | Infraestrutura só no Google Cloud (Cloud Run), sem AWS. | Q7 |
| C-T4 | O retorno do OAuth do Strava e do Garmin no app depende de Universal/App Links hospedados em `runmind.com.br`. | Q8 |
| C-T5 | Paridade: tudo o que o app atual tem precisa existir no Flutter; em divergência, o app atual vale. | Q1, intent-statement |

## Organizacionais

| ID | Restrição | Origem |
|----|-----------|--------|
| C-O1 | Uma pessoa constrói (você, com agentes de IA) e uma pessoa decide escopo e prioridade (você). | Q6, intent-statement |
| C-O2 | O backend fica congelado durante o rollout escalonado. | Q8 |
| C-O3 | Sem data fixa e sem limite de orçamento além das contas de loja. | Q8, intent-statement |
| C-O4 | Verificação manual por fase (UAT) como gate, com commit direto em `main`, conforme as práticas do time. | team.md |

## Regulatórias e de loja

| ID | Restrição | Origem |
|----|-----------|--------|
| C-R1 | LGPD, incluindo dados de saúde e de treino. | Q5 |
| C-R2 | A App Store exige Sign in with Apple em apps que oferecem login Google, além de URL de privacidade e fluxo de exclusão de conta. | Q3, Q5 |
| C-R3 | As páginas legais continuam na web, e o app aponta para elas. | Q5, intent-statement |
| C-R4 | O mesmo app nas lojas (`com.br.runmind.app`) passa a ser o binário Flutter. | Q2 |
