# Perguntas do Design Funcional — U2 u2-login

Contexto: o login com Strava monta a URL de autorização no app, com o client ID do Strava (FR2.3). Os dois caminhos de deploy da web discordam sobre o client ID de produção: `cloudbuild.yaml` usa `263776` e `scripts/deploy.sh` usa `165299` (`team.md`, Deployment, "Discrepância sinalizada"). O app precisa do mesmo app Strava que o `runmid-api` usa para trocar o código, ou a troca falha.

## Q1. [Operação] Qual é o client ID do Strava de produção

A. `263776`, o do `cloudbuild.yaml`
B. `165299`, o do `scripts/deploy.sh`
X. Other (please specify)

[Answer]: B
