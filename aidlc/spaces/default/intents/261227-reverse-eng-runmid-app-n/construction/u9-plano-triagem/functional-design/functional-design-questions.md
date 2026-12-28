# Perguntas do Design Funcional — U9 u9-plano-triagem

Contexto:
- **Pedido da história:** a AC6.1.5 diz: "Given o relato foi classificado como grave, When o corredor volta ao dia, Then o treino está pausado com a mensagem de que o responsável técnico vai revisar."
- **O que o `runmid-api` faz hoje:** `POST /api/v1/corredor/triage` devolve o caso com `status` (`restrito` quando é grave). Não há endpoint do corredor que devolva os casos dele, e a semana do plano (`/corredor/grupo/semana-atual`) não marca pausa.
- **O que a web faz:** mostra "Seu treino foi pausado…" só logo depois do relato; ao recarregar, a mensagem some.
- **Restrições:** o backend não pode mudar (C-T1). O texto do relato nunca vai para o aparelho (ADR-006).

## Q1. [Produto] Como o app mostra o dia pausado quando o corredor volta

A. O app guarda no aparelho só que houve um relato grave, com a data e a semana, nunca o texto. Mostra o dia pausado (ícone e mensagem) até o fim daquela semana do plano, e o aviso some quando o servidor readaptar a semana (Recommended: cumpre a AC6.1.5 sem mudar o backend nem guardar dado clínico)
B. Igual à web: a mensagem de pausa aparece só logo depois do relato e não volta ao reabrir (a AC6.1.5 fica cumprida só em parte)
X. Other (please specify)

[Answer]: A
