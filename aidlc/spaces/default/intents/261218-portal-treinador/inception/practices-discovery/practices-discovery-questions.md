# Practices Discovery — Entrevista

Rascunho em `team-practices.md` gerado por evidência (git log, config de CI/CD, CodeKB).
As perguntas abaixo cobrem só o que a evidência não conseguiu resolver sozinha.

## Q1. [Entrega] O histórico mostra quase tudo indo direto pra `main` (só 1 PR em todo o histórico); o resto é commit direto ou merge de branches de tarefa de curta duração. Isso deve continuar assim, ou você quer formalizar revisão por PR pra esta feature específica (ela vai lidar com dados de saúde/LGPD)?

A. Manter como está — push direto em `main` continua sendo o normal
B. Formalizar PR só para esta feature (Portal do Treinador), por causa dos dados sensíveis
C. Formalizar PR para o projeto inteiro daqui pra frente
D. Not yet defined
X. Other (please specify)

[Answer]: A. Manter como está — push direto em `main` continua sendo o normal

## Q2. [Entrega] Construir uma fatia fina de ponta a ponta primeiro? Um walking skeleton é uma versão mínima que roda do início ao fim, construída primeiro pra provar que as peças se conectam antes das funcionalidades reais entrarem. O padrão observado no histórico (fases numeradas → implementação → relatório de verificação → UAT) é algo parecido — isso é uma prática que o time quer manter formalmente pra esta feature?

A. Sim, sempre — cada capacidade nova (classificação, prescrição, triagem, fila) começa por uma fatia mínima fim-a-fim antes de entrar em detalhe
B. Não — construir as funcionalidades completas direto, sem essa ceremonia
C. Depende do tamanho da capacidade
D. Not yet defined
X. Other (please specify)

[Answer]: A. Sim, sempre — cada capacidade nova (classificação, prescrição, triagem, fila) começa por uma fatia mínima fim-a-fim antes de entrar em detalhe

## Q3. [DevOps] Encontramos 2 caminhos de deploy coexistindo: um workflow do GitHub Actions (`deploy.yml`) que faz deploy automático a cada push em `main` (com o secret `GCP_SA_KEY` configurado), e o script manual (`scripts/deploy.sh` + `cloudbuild.yaml`) que foi alterado há poucos dias (12/12) e parece ser o que está realmente em uso. Isso contradiz o que está registrado — "no auto-deploy anywhere". O workflow automático ainda deve existir, ou é resquício de uma tentativa anterior e deveria ser desativado?

A. É resquício — desativar/remover o workflow automático (`deploy.yml`); manter só o deploy manual
B. Está ativo e deve continuar — uso os dois dependendo do caso
C. Not yet defined — preciso verificar antes de decidir
X. Other (please specify)

[Answer]: B. Está ativo e deve continuar — uso os dois dependendo do caso

## Q4. [Qualidade] Hoje não há testes automatizados no frontend (runmid-app) nem framework configurado; a verificação é manual/UAT. Pra esta feature, a metodologia de teste deve ser:

A. Test-after, sem mudar nada — mantém como está hoje (revisão manual/UAT)
B. Introduzir testes automatizados test-after pra esta feature, começando pelo módulo `portal-coaching` (seria o primeiro com suíte)
C. Introduzir TDD/BDD pra esta feature
D. Not yet defined
X. Other (please specify)

[Answer]: A. Test-after, sem mudar nada — mantém como está hoje (revisão manual/UAT)

## Q5. [Qualidade] Não há formatter configurado (só ESLint com `next/core-web-vitals`), e o lint só roda no workflow do GitHub Actions — o caminho de deploy manual que você usa hoje pula o lint inteiramente. Quer manter assim, ou adicionar um formatter (Prettier) e/ou rodar lint também antes do deploy manual?

A. Manter como está — só ESLint, só no CI do GitHub Actions
B. Adicionar Prettier e rodar lint também antes do deploy manual
C. Not yet defined
X. Other (please specify)

[Answer]: A. Manter como está — só ESLint, só no CI do GitHub Actions

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
