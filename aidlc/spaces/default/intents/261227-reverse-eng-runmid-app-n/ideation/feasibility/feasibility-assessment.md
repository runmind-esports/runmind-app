# Avaliação de Viabilidade — Reescrita do app RunMind em Flutter

Entrada: `intent-statement.md` (Intent Capture). Meta: paridade com o app atual, aceite nas duas lojas e rollout em 100%. Respostas desta etapa em `feasibility-questions.md` (Q1–Q8).

## Veredito

**Viável, com riscos concentrados em conformidade com as lojas e em integrações de login/OAuth.** O trabalho já está parcialmente em andamento no plano GSD do runmind-app-flutter (Fase 0 feita, Fase 1 em curso). O time é você, com agentes de IA, já experiente em Flutter/Dart (Q6). Não há limite de orçamento além das contas de loja (Q8).

## Viabilidade técnica

| Área | Avaliação | Base |
|------|-----------|------|
| Paridade de telas e funcionalidades | Viável. O app atual é a referência de "tudo", e o plano GSD é corrigido quando omitir algo (Q1). | Q1, intent-statement |
| Integração com o backend existente | Viável. Os 4 serviços Cloud Run já atendem o app atual. Só duas mudanças de backend entram: o endpoint de Sign in with Apple e a validação de compras nativas no `runmid-api` (Q3). | Q3, Q4, Q7 |
| Login social (Google, Strava, Garmin, Apple no iOS) | Viável, com bloqueio conhecido: o retorno do OAuth do Strava e do Garmin depende de Universal/App Links hospedados em `runmind.com.br` (Q8). | Q4, Q8 |
| Dados de saúde (HealthKit, Health Connect) | Viável. Exige declarações específicas nas lojas e cuidado com LGPD para dados de saúde (Q5). | Q4, Q5 |
| Compras no app | Viável, de complexidade média-alta: troca do RevenueCat por validação nativa e migração de quem já paga, sem perder a assinatura (Q3). | Q3 |
| Substituição do app nas lojas | Viável. O binário Flutter assume o mesmo app (`com.br.runmind.app`) e o Capacitor deixa de existir em 100% (Q2). | Q2 |

## Riscos principais

Os riscos estão detalhados em `raid-log.md`. Os três maiores:

1. Rejeição na revisão das lojas (Sign in with Apple, privacidade, dados de saúde, exclusão de conta).
2. Usuários pagantes perdendo a assinatura na troca do RevenueCat pela validação nativa.
3. O OAuth do Strava e do Garmin não fechar no aparelho enquanto os Universal/App Links não estiverem hospedados.

## Conclusão

Recomendo seguir para a definição de escopo. Nenhum dos riscos acima é impeditivo. Todos têm mitigação conhecida no plano GSD ou nas exigências das lojas, que podem ser verificadas antes do envio.

## Assumptions & Open Questions

- Hipótese: a cadência "7 dias Internal → 7 dias 20% → 100%" do plano GSD continua sendo o formato do rollout escalonado. [assumption]
