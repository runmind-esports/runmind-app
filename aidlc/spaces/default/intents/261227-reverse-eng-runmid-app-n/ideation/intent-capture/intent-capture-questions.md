# Intent Capture & Framing — Perguntas

## Sources

- [desc] Initial description: "Reverse-engineer the existing runmid-app (Next.js 14 + Capacitor, TypeScript) frontend's embedded business logic (API routes, hooks, services -- especially integrations like Strava/Garmin/Health, chat, training) and extract/reimplement it as a standalone Node.js backend service, separate from the Next.js/React frontend. This frontend app is being replaced by a native Flutter rewrite (runmind-app-flutter) and will eventually be retired; the goal is to preserve its business logic as a maintainable, framework-independent Node service rather than losing it when the Next.js app is decommissioned."
- [scope] Workflow-selected scope: `mvp`.

> A descrição registrada acima fala em extrair a lógica para um serviço Node. Ela foi corrigida por você (Q1): o objetivo deste trabalho é reescrever o runmind-app em Flutter, e a extração para um serviço Node sai do trabalho.

## Q1. [Produto] Qual é o objetivo deste trabalho?

A. Reescrever o runmind-app em Flutter; a extração da lógica para um serviço Node.js sai do trabalho
B. Extrair a lógica do runmid-app para um serviço Node.js (como diz a descrição registrada)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Reescrever o runmind-app em Flutter; a extração da lógica para um serviço Node.js sai do trabalho. (Suas palavras: "quero rescrever o projeto runmind-app em flutter..." e "remove esse extrair logia. e vamos no passo 1.")

## Q2. [Produto] Qual é a fonte da especificação do que precisa ser construído?

Define o que as etapas seguintes (requisitos, design funcional) tratam como verdade.

A. O que já está planejado no GSD do projeto irmão runmind-app-flutter (`.planning/ROADMAP.md` + `.planning/REQUIREMENTS.md`); o código TypeScript do runmid-app e o documento de design "Runmind fluxo de telas.html" servem só de referência de "como é feito hoje" e de UI, não como fonte da spec
B. O código TypeScript do runmid-app (engenharia reversa)
C. Uma combinação, com o código como fonte principal
D. Not yet defined
X. Other (please specify)

[Answer]: A. O que já está planejado no GSD do projeto irmão runmind-app-flutter (`.planning/ROADMAP.md` + `.planning/REQUIREMENTS.md`); o código TypeScript do runmid-app e o documento de design "Runmind fluxo de telas.html" servem só de referência de "como é feito hoje" e de UI, não como fonte da spec. (Respondido por você na mensagem de 27/12 antes das perguntas.)

## Q3. [Produto] Como este trabalho se relaciona com o plano GSD que já está em andamento no runmind-app-flutter?

O ROADMAP do Flutter já tem as Fases 0 a 6 (a Fase 1, Auth & HTTP, está em curso, e a 0 já foi feita). Preciso saber o que este trabalho cobre para não duplicar o planejamento.

A. Este trabalho assume a reescrita daqui em diante: o GSD vira a spec de entrada e o histórico, e o planejamento e a construção das fases restantes passam a ser feitos aqui
B. Este trabalho cobre só algumas fases do ROADMAP (diga quais); o resto continua no GSD
C. Os dois seguem em paralelo: o GSD conduz a construção e este trabalho serve de revisão e registro de decisões
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [Produto] Qual problema de negócio a reescrita em Flutter resolve?

A. Limitações do app atual em Next.js + Capacitor (desempenho, integrações nativas como Health e compras no app)
B. Conformidade com as lojas (ex.: Sign in with Apple, declarações de privacidade) e risco de rejeição do binário atual
C. Ambos (A e B)
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q5. [Produto] Quem se beneficia diretamente? (select all that apply)

A. Os corredores que usam o RunMind no celular (iOS e Android)
B. Você, que mantém o app (uma base nativa no lugar de Next.js + Capacitor)
C. O treinador (Joelson) e quem ele atende
D. Not identified
X. Other (please specify)

[Answer]: A, B

## Q6. [Produto] O que conta como sucesso desta primeira versão?

Precisa ser algo que dê para verificar (sim/não).

A. Paridade de funcionalidades com o app atual, com o novo binário aceito nas duas lojas e o rollout escalonado concluído (100% dos usuários)
B. Indicadores de qualidade após o lançamento (ex.: taxa de crash e nota na loja iguais ou melhores que as do app atual; diga os números)
C. A e B
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q7. [Produto] Por que agora? Existe uma data que puxa isso?

A. Uma data de lançamento definida (diga qual)
B. O lançamento com o treinador Joelson em 04/01/2027
C. Não há data fixa; é para entregar o quanto antes
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q8. [Produto] Quem decide escopo e prioridade, e quem influencia?

A. Só você (Douglas) decide; ninguém mais influencia
B. Você decide; o Joelson (treinador) influencia no que toca treino
C. Você decide; outra pessoa influencia (diga quem)
D. Not identified
X. Other (please specify)

[Answer]: A

## Q9. [Produto] Há algum requisito de comunicação ou cadência de status?

A. None — os relatórios de verificação por fase (padrão do repositório) bastam
B. Atualização para alguém específico em uma cadência (diga quem e quando)
C. Not applicable
X. Other (please specify)

[Answer]: A

## Q10. [Produto] O que esta primeira versão (plano mvp, já escolhido) NÃO faz? (select all that apply)

A. Não muda o backend além das duas exceções já previstas (Sign in with Apple e validação de compras no app)
B. Não traz funcionalidades novas além da paridade com o app atual
C. Não desativa o app web Next.js
D. None — nada excluído por enquanto
X. Other (please specify)

[Answer]: X. "nao entendi essa pergunta. eu quero ter tudo que ja existe no runmind-app no flutter."

## Q11. [Produto] "Tudo que já existe no runmind-app" inclui as partes que hoje são só web?

Você quer tudo do runmind-app no Flutter (Q10). Além das telas que o corredor usa (login, onboarding, chat, treino, grupo, eventos, configurações, integrações Strava/Garmin/Google Health, assinatura, RunPoints, WhatsApp), o runmind-app tem partes que hoje são só web: a landing page (`/`), o Portal (`/portal`: login de admin, códigos promocionais, contas, lista de espera, eventos, área do treinador/coaching e triagem) e as páginas legais (`/privacy`, `/terms`, `/data-deletion`). Preciso saber se elas também vão para o Flutter.

A. Sim, tudo: o app do corredor, o Portal (admin e treinador), a landing page e as páginas legais vão para o Flutter
B. O app do corredor e as páginas legais vão para o Flutter; o Portal e a landing page continuam na web (Next.js)
C. O app do corredor, as páginas legais e a área do treinador do Portal vão para o Flutter; o admin do Portal e a landing page continuam na web
D. Not yet defined
X. Other (please specify)

[Answer]: X. "so o app mesmo sem ladingpage, portal etc apenas o app runmind"

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Objetivo (Q1): reescrever o runmind-app em Flutter; a extração da lógica para um serviço Node.js saiu do trabalho.
- Fonte da spec (Q2): o plano GSD do runmind-app-flutter (`ROADMAP.md` + `REQUIREMENTS.md`); o código TypeScript do runmid-app e o "Runmind fluxo de telas.html" são só referência de como é feito hoje e de UI.
- Relação com o GSD (Q3): este trabalho assume a reescrita daqui em diante; o GSD vira spec de entrada e histórico.
- Problema (Q4): limitações do Next.js + Capacitor (desempenho, integrações nativas como Health e compras no app) e conformidade com as lojas.
- Quem se beneficia (Q5): os corredores no celular (iOS e Android) e você, que mantém o app.
- Sucesso (Q6): paridade com o app atual, binário aceito nas duas lojas e rollout escalonado concluído (100%).
- Por que agora (Q7): sem data fixa; entregar o quanto antes.
- Decisão (Q8): só você decide escopo e prioridade.
- Comunicação (Q9): nenhuma além dos relatórios de verificação por fase.
- Limite da primeira versão (Q10, Q11): tudo o que já existe no app RunMind vai para o Flutter; a landing page, o Portal "etc" ficam de fora (só o app RunMind).

- Looks correct
- Request changes

[Answer]: Looks correct

## Assumption Confirmation

- As páginas legais da web (`/privacy`, `/terms`, `/data-deletion`) ficam de fora do Flutter junto com a landing page e o Portal, dentro do "etc" da resposta à Q11.

A. Accept assumptions
B. Convert to follow-up questions

[Answer]: A. Accept assumptions
