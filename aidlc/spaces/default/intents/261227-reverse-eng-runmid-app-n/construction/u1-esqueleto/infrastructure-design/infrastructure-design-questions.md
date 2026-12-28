# Perguntas — Infrastructure Design da U1 (u1-esqueleto)

A U1 roda no aparelho e não cria servidor nem recurso de nuvem: usa os serviços que já existem (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`), que não mudam (C-T1). Build e envio são locais, sem CI para o app (`team.md`, Deployment). Ficam dois pontos de configuração de serviço externo.

## Q1. [Operação] Como o Sentry separa os dois sabores?

A. Um projeto Sentry só para o app Flutter, com o sabor como `environment` (`staging`, `prod`)
B. Dois projetos Sentry, um por sabor, cada um com o seu DSN
X. Other (please specify)

[Answer]: A. Um projeto Sentry só para o app Flutter, com o sabor como `environment` (`staging`, `prod`)

## Q2. [Operação] Para onde vão os alertas de crash do app?

A. Alerta do Sentry por e-mail ao mantenedor quando surge um erro novo ou quando a taxa de sessões sem crash cai abaixo de 99% no `prod`
B. Sem alerta; o mantenedor olha o painel do Sentry a cada versão e a cada degrau do rollout
X. Other (please specify)

[Answer]: B. Sem alerta; o mantenedor olha o painel do Sentry a cada versão e a cada degrau do rollout

## Consolidated Summary Confirmation

- Um projeto Sentry só para o app Flutter, com o sabor como `environment` (`staging`, `prod`) [Q1].
- Sem alerta automático; o mantenedor olha o painel do Sentry a cada versão e a cada degrau do rollout [Q2].

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
