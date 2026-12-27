# RAID Log — Reescrita do app RunMind em Flutter

Entrada: `intent-statement.md`. Respostas desta etapa em `feasibility-questions.md`.

## Riscos

| ID | Risco | Impacto | Probabilidade | Mitigação | Origem |
|----|-------|---------|---------------|-----------|--------|
| R1 | Rejeição na revisão da App Store ou do Google Play (Sign in with Apple, privacidade, dados de saúde, exclusão de conta) | Alto | Média | Checar as exigências de cada loja antes do envio; páginas legais na web linkadas no app | Q3, Q5 |
| R2 | Assinantes perdem o acesso pago na troca do RevenueCat pela validação nativa | Alto | Média | Migração via restauração de compras no primeiro uso; RevenueCat e validação nativa coexistindo até o fim do rollout | Q3 |
| R3 | O OAuth do Strava e do Garmin não fecha no aparelho sem os Universal/App Links | Médio | Alta até a hospedagem | Hospedar os links em `runmind.com.br` antes de liberar o login Strava/Garmin | Q8 |
| R4 | Alguma funcionalidade do app atual fica de fora porque o plano GSD não a lista | Médio | Média | Regra: o app atual vale e o plano GSD é corrigido (Q1); conferir as telas do app atual contra o plano | Q1 |
| R5 | Uma única pessoa constrói e decide, o que concentra o conhecimento e cria gargalo | Médio | Média | Decisões registradas neste trabalho; agentes de IA como apoio | Q6 |

## Suposições

| ID | Suposição | Origem |
|----|-----------|--------|
| A1 | Hipótese: o rollout escalonado segue o formato do plano GSD (7 dias Internal → 7 dias 20% → 100%) | plano GSD |
| A2 | Os serviços de backend atuais suportam o app Flutter sem mudanças além das duas exceções | Q3 |

## Problemas

| ID | Problema | Origem |
|----|----------|--------|
| I1 | O app atual não tem Sign in with Apple, então a primeira versão precisa adicioná-lo (exceção à paridade) | Q3 |

## Dependências

| ID | Dependência | Origem |
|----|-------------|--------|
| D1 | Hospedagem dos Universal/App Links em `runmind.com.br` | Q8 |
| D2 | Endpoint de Sign in with Apple no backend | Q3 |
| D3 | Validação de compras nativas no `runmid-api` | Q3 |
| D4 | Contas de desenvolvedor ativas na App Store e no Google Play | Q8 |
