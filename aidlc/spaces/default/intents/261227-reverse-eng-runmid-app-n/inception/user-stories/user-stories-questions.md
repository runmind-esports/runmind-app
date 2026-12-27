# User Stories — plano das histórias e perguntas

Entrada: `inception/requirements-analysis/requirements.md` (FR1–FR12, NFR1–NFR10), com o mapeamento do app atual em `aidlc/spaces/default/codekb/runmid-app/` (`business-overview.md`, `component-inventory.md`) e `inception/practices-discovery/team-practices.md`.

## Plano proposto

- **Avaliação:** as histórias entram. O app é inteiro voltado ao corredor, tem vários perfis de uso (novo, ativo, assinante, vindo do app Capacitor) e regras de negócio não triviais (sessão, compras, triagem, limite diário).
- **Formato:** "Como [persona], quero [ação], para [benefício]", seguindo INVEST; IDs `US{grupo}.{seq}` e critérios `AC{grupo}.{seq}.{n}`.
- **Critérios de aceite:** Given/When/Then com as palavras-chave em inglês e o texto em PT-BR, como em `requirements.md`; cada história tem ao menos um caminho de erro. [assumption]
- **Prioridade:** MoSCoW por história (Q5). A linha do MVP é decidida no Delivery Planning.
- **Abordagem de quebra, granularidade e personas:** perguntas abaixo.

## Q1. [Produto] Quem são as personas das histórias?

O app atual tem um único tipo de usuário (o corredor), mas ele chega ao app em situações diferentes, e algumas regras só valem para uma delas (o aviso de reescrita e a restauração automática da assinatura valem só para quem veio do app Capacitor; o onboarding só para conta sem perfil).

A. Quatro personas do corredor: novo (sem perfil de treino), ativo no plano gratuito, assinante pago, e quem migra do app Capacitor
B. Uma persona só, "corredor", com as situações tratadas nos critérios de aceite
C. Duas personas: corredor novo e corredor que já usa o RunMind (gratuito, pago ou vindo do Capacitor)
X. Other (please specify)

[Answer]: B

## Q2. [Produto] Como ficam os requisitos técnicos e de lançamento que não têm o corredor como ator?

A fundação (sabores, version gate, clientes HTTP, Sentry: FR1), o lançamento nas lojas (FR12) e boa parte dos não funcionais (NFR1–NFR10) são feitos pelo mantenedor, não usados pelo corredor.

A. Histórias de uma persona "mantenedor do app" (quem builda, envia e promove o rollout)
B. Ficam fora das histórias, como habilitadores técnicos; no `traceability.json` apontam para a etapa seguinte que os trata (design, NFR, deploy)
C. Viram critérios de aceite das histórias do corredor (o refresh único de token entra na história de sessão, o 426 na de atualização obrigatória), e só o lançamento (FR12) vira história do mantenedor
X. Other (please specify)

[Answer]: A

## Q3. [Produto] Como agrupar as histórias?

A. Um épico por capacidade, seguindo FR1–FR12 (Login, Onboarding, Chat, Eventos, Plano, Treino, Integrações, Assinatura, Configurações, WhatsApp, Lançamento)
B. Pela jornada do corredor: primeiro acesso → uso diário → gerenciar conta e assinatura
C. Por persona
X. Other (please specify)

[Answer]: A

## Q4. [Produto] Qual o tamanho de cada história?

São 72 sub-requisitos funcionais. O tamanho define quantas histórias saem e quanto cada uma cabe numa fatia de 1 a 3 dias.

A. Uma história por objetivo do corredor, juntando sub-requisitos que só fazem sentido juntos (cerca de 40 histórias)
B. Uma história por sub-requisito (cerca de 70 histórias)
C. Uma história por capacidade (cerca de 14 histórias, mais próximas de épicos)
X. Other (please specify)

[Answer]: C

## Q5. [Produto] Como priorizar, se o critério de sucesso é paridade total?

A paridade com o app atual é condição para o lançamento, então quase tudo seria Must. A MoSCoW serve aqui para dizer ao Delivery Planning o que entra primeiro e o que pode sair se o prazo apertar.

A. Must para a jornada que segura o lançamento (login, onboarding, chat básico, plano de treino, assinatura, atualização obrigatória, exigências das lojas); Should para o resto da paridade (eventos, treino, projetos e anexos, Garmin, WhatsApp, RunPoints, código promocional, inglês)
B. Tudo que existe no app atual é Must; Should só para o que é novo (inglês com seletor)
C. Tudo Must, sem distinção; a ordem fica para o Delivery Planning
X. Other (please specify)

[Answer]: A

## Q6. [Produto] O que acontece com o texto que vem do servidor quando o app está em inglês?

A interface vai ter PT-BR e EN com seletor (FR1.7, FR10.1). Mas as respostas do coach, os textos do plano, os eventos e as mensagens de erro do servidor vêm em português, e o backend está congelado.

A. Aceito: com o app em inglês, a interface fica em inglês e o conteúdo do servidor segue em português; as histórias dizem isso
B. O seletor de idioma só aparece quando o backend tiver conteúdo em inglês (fica fora da v1)
C. O app traduz no aparelho as mensagens de erro conhecidas do servidor; o resto do conteúdo segue em português
X. Other (please specify)

[Answer]: A

## Q7. [Design] O que o corredor vê quando o aparelho está sem internet?

O app web não tem comportamento offline. O requisito de confiabilidade (NFR4) pede que toda tela em erro mostre mensagem e ação, mas não diz se algo fica visível sem rede.

A. Sem modo offline: a tela mostra "Sem conexão" com "Tentar de novo", e nada é guardado no aparelho
B. As últimas conversas, o plano da semana e as atividades ficam visíveis só para leitura, com o aviso de quando foram atualizados; enviar e alterar pede rede
C. Só o plano da semana fica visível offline (para o corredor ver o treino na rua); o resto pede rede
X. Other (please specify)

[Answer]: A

## Q8. [Desenvolvimento] Quanto tempo o app espera uma resposta do servidor antes de mostrar erro?

O app web não define tempo limite em nenhuma chamada. O envio de mensagem no chat é bloqueante e espera a resposta inteira do coach (FR4.3), então pode demorar bem mais que as outras chamadas.

A. 30 s nas chamadas comuns e 120 s no envio de mensagem do chat
B. 15 s nas chamadas comuns e 60 s no envio de mensagem do chat
C. Um valor só, 60 s, para todas as chamadas
X. Other (please specify)

[Answer]: A

## Q9. [Produto] Uma história por capacidade (Q4) junta partes com prioridades diferentes (Q5). O que fazer?

Exemplos: o chat básico é Must e os projetos e anexos são Should; Strava e Saúde são Must e Garmin é Should; a assinatura é Must e o código promocional e os RunPoints são Should. Numa história única, a prioridade não consegue dizer isso.

A. Separar só onde a prioridade muda (chat básico / projetos e anexos; Strava e Saúde / Garmin; assinatura / código promocional e RunPoints; inglês à parte): cerca de 18 histórias
B. Manter cerca de 14 histórias e marcar a prioridade em cada critério de aceite
C. Manter cerca de 14 histórias com a prioridade da parte mais alta (Must), e as partes Should listadas na própria história
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Personas: uma persona do corredor, com as situações (novo, gratuito, assinante, vindo do Capacitor) nos critérios de aceite (Q1: B), mais a persona "mantenedor do app" para fundação, lançamento e não funcionais (Q2: A).
- Agrupamento: um épico por capacidade, seguindo FR1–FR12 (Q3: A).
- Tamanho: cerca de 14 histórias, uma por capacidade (Q4: C), com a prioridade marcada em cada critério de aceite (Q9: B).
- Prioridade: Must para login, onboarding, chat básico, plano de treino, assinatura, atualização obrigatória e exigências das lojas; Should para eventos, treino, projetos e anexos, Garmin, WhatsApp, RunPoints, código promocional e inglês (Q5: A).
- Idioma: com o app em inglês, a interface fica em inglês e o conteúdo do servidor segue em português (Q6: A).
- Sem rede: sem modo offline; a tela mostra "Sem conexão" com "Tentar de novo" e nada é guardado no aparelho (Q7: A).
- Tempo limite: 30 s nas chamadas comuns e 120 s no envio de mensagem do chat (Q8: A).
- Critérios de aceite em Given/When/Then, palavras-chave em inglês e texto em PT-BR, com ao menos um caminho de erro por história. [assumption]

- Looks correct
- Request changes

[Answer]: Looks correct
