# Practices Discovery — Perguntas

Base: rascunho em `team-practices.md`, `discovered-rules.md` e `evidence.md`, mais as práticas já afirmadas em `aidlc/spaces/default/memory/team.md` (feitas para o app web Next.js). Aqui entra só o que as evidências não resolvem para o app Flutter.

## Q1. [Release] Onde fica hospedado o repositório do app Flutter?

Hoje o `runmind-app-flutter` só existe no seu computador, sem remote. Por isso nenhum CI roda, e o Codemagic nunca foi ativado.

A. GitHub, na mesma organização do `runmid-app`
B. GitHub, em outra conta
C. Por enquanto fica só local
X. Other (please specify)

[Answer]: A. GitHub, na mesma organização do `runmid-app`

## Q2. [Release] Como as mudanças entram no app Flutter e de onde sai a versão de produção?

Na web você faz push direto em `main`. O `codemagic.yaml` planejado só publica produção a partir de branches `release/*`, e essas branches nunca existiram em nenhum dos dois repositórios.

A. Push direto em `main`, e a produção sai de uma tag de versão
B. Push direto em `main`, e a produção sai de um disparo manual
C. Uma branch `release/*` para cada versão
X. Other (please specify)

[Answer]: A. Push direto em `main`, e a produção sai de uma tag de versão

## Q3. [Release] Como o app é buildado e publicado nas lojas, e quem aprova cada etapa do rollout?

O plano é Codemagic, depois TestFlight e Play Internal, com promoção manual: 7 dias em Internal, 7 dias em 20%, depois 100%. Um app de loja não volta para a versão anterior. O plano de reversão é pausar o rollout, forçar a atualização (HTTP 426) e corrigir com uma nova versão.

A. Codemagic como planejado, e você aprova cada etapa
B. GitHub Actions, como a web
C. Build local e envio manual às lojas
X. Other (please specify)

[Answer]: C. Build local e envio manual às lojas

## Q4. [Qualidade] Em que ordem os testes são escritos no app Flutter?

No código Flutter até agora, a lógica tem o teste escrito antes da implementação: primeiro o teste falha, depois o código o faz passar. As telas são testadas depois. São 62 arquivos e cerca de 373 testes. A web não tem nenhum teste.

A. Manter assim: lógica com teste antes, telas com teste depois
B. Teste antes em tudo
C. Teste depois em tudo
X. Other (please specify)

[Answer]: A. Manter assim: lógica com teste antes, telas com teste depois

## Q5. [Qualidade] Qual a cobertura mínima de testes do app Flutter?

O plano `mvp` exige, por padrão, 80% das linhas cobertas, checado no CI antes de entrar em `main`. Hoje o CI roda `flutter test --coverage`, mas não define um mínimo.

A. Adotar 80% no CI
B. Adotar outro número (diga qual)
C. Sem mínimo: só manter os testes passando
X. Other (please specify)

[Answer]: B. Adotar outro número: 60

## Q6. [Qualidade] Quando o app é verificado num aparelho de verdade?

Na web, cada fase é verificada à mão antes de avançar (UAT). O `ROADMAP.md` do Flutter deixa toda a verificação em aparelho para uma única rodada no fim. As duas práticas se contradizem.

A. No aparelho ao fim de cada fase
B. Uma rodada única antes do envio às lojas
C. Por fase só nas integrações nativas (login, Saúde, compras), o resto no fim
X. Other (please specify)

[Answer]: B. Uma rodada única antes do envio às lojas

## Q7. [Entrega] Construir primeiro uma fatia fina de ponta a ponta? Um walking skeleton é uma versão mínima que funciona do começo ao fim, construída antes para provar que as peças se conectam e só depois receber as funcionalidades de verdade.

No Portal do Treinador o time respondeu "sempre", mas a regra fala só das capacidades do Portal.

A. Sim, sempre, em cada capacidade do app (Strava, Saúde, Garmin, compras, Meu Grupo, WhatsApp...)
B. Só no primeiro pedaço da reescrita
C. Depende do tamanho da capacidade
X. Other (please specify)

[Answer]: A. Sim, sempre, em cada capacidade do app (Strava, Saúde, Garmin, compras, Meu Grupo, WhatsApp...)

## Q8. [Arquitetura] As restrições rígidas que você deu na Ideation viram regras permanentes?

São três: nenhum deploy de backend durante o rollout; nenhuma mudança de backend além de Sign in with Apple e validação de compras; nada fora do Google Cloud.

A. As três viram regras permanentes do projeto
B. Valem só durante esta reescrita, não como regra do projeto
C. Quero ajustar alguma (diga qual)
X. Other (please specify)

[Answer]: A. As três viram regras permanentes do projeto

## Q9. [Release] Onde os 60% de cobertura são checados?

Você escolheu build local e envio manual às lojas (Q3), então o Codemagic não entra. Mesmo assim, o mínimo de 60% (Q5) precisa ser checado em algum lugar.

A. GitHub Actions roda os testes e checa os 60% a cada push em `main` (sem build nem publicação)
B. Um script local roda os testes e checa os 60% antes de criar a tag e buildar
C. Os dois
X. Other (please specify)

[Answer]: B. Um script local roda os testes e checa os 60% antes de criar a tag e buildar

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Repositório Flutter no GitHub, na mesma organização do `runmid-app` (Q1)
- Push direto em `main`; a versão de produção sai de uma tag de versão (Q2)
- Build local e envio manual às lojas; o Codemagic sai do plano (Q3)
- Testes: lógica com teste antes da implementação, telas com teste depois (Q4)
- Cobertura mínima de 60% (Q5), checada por um script local antes de criar a tag e buildar, sem CI (Q9)
- Verificação em aparelho: uma rodada única antes do envio às lojas (Q6)
- Fatia fina de ponta a ponta sempre, em cada capacidade do app (Q7)
- Viram regras permanentes do projeto: nenhum deploy de backend durante o rollout; nenhuma mudança de backend além de Sign in with Apple e validação de compras; nada fora do Google Cloud (Q8)
- As práticas já afirmadas para a web continuam como estão

- Looks correct
- Request changes

[Answer]: Looks correct
