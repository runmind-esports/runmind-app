# Rough Mockups — Perguntas

Contexto: a spec é o plano GSD do runmind-app-flutter. O app atual (runmid-app) e o documento de design "Runmind fluxo de telas.html" são referência de como é hoje e de UI. O documento de design já tem cerca de 57 telas nos fluxos de login (L1–L6), onboarding (O0–O12), chat (C1–C13), plano de treino (G1–G12) e eventos (E1–E4). Não cobre configurações e integrações, assinatura e RunPoints, treino (semana, histórico, detalhe), WhatsApp, lista de espera e alerta de integração.

## Q1. [Design] Base dos wireframes

O documento de design já desenha boa parte das telas. Como os wireframes desta etapa devem usar isso?

A. Usar o documento de design como referência para os fluxos que ele já cobre, e fazer aqui wireframes só do que falta (configurações e integrações, assinatura e RunPoints, treino, WhatsApp, lista de espera, alerta de integração), mais um mapa de todas as telas
B. Refazer aqui todas as telas em baixa fidelidade, usando o documento de design só para comparar
C. Só o mapa de telas e o fluxo do usuário, sem wireframes de tela
X. Other (please specify)

[Answer]: A

## Q2. [Design] Navegação principal do app

No app atual, o chat é a tela inicial e o menu lateral (tela C9) leva a Eventos, Plano, Treino e Configurações. O plano GSD tem as duas coisas: uma barra de abas depois do login (FOUND-08) e o acesso a Eventos pelo menu lateral do chat (EVT-01). Qual navegação o app Flutter deve ter?

A. Igual ao app atual: chat como tela inicial e menu lateral para as outras áreas
B. Barra de abas embaixo (por exemplo Chat, Plano, Treino, Eventos, Configurações)
C. Barra de abas para as áreas principais e menu lateral para as secundárias
X. Other (please specify)

[Answer]: A

## Q3. [Design] Identidade visual

O app atual usa cores e fontes próprias (Manrope e Poppins, tokens do Tailwind), que o documento de design registra em "Cores e tipografia". Que aparência o app Flutter deve ter?

A. A mesma identidade do app atual (cores, fontes, espaçamentos), aplicada com componentes Material 3
B. Visual nativo padrão do Material 3 / iOS, só com as cores do RunMind
C. Uma identidade nova
X. Other (please specify)

[Answer]: A

## Q4. [Design] Tema claro e escuro

O app atual abre no tema escuro e tem um botão para trocar de tema. Como deve ser no Flutter?

A. Igual ao atual: escuro por padrão, com opção de trocar para claro
B. Só tema escuro
C. Seguir o tema do sistema do celular, com opção de trocar
X. Other (please specify)

[Answer]: A

## Q5. [Produto] Aparelhos e orientação

Em quais aparelhos o app precisa funcionar bem?

A. Só celulares (iOS e Android), na vertical
B. Celulares e tablets, com layout adaptado para tablet
C. Celulares; nos tablets o app só abre esticado, sem layout próprio
X. Other (please specify)

[Answer]: A

## Q6. [Produto] Acessibilidade

Qual é o nível de acessibilidade exigido nesta primeira versão?

A. WCAG 2.1 AA como base: contraste mínimo, rótulos para leitor de tela (VoiceOver e TalkBack), áreas de toque de 48dp e respeito ao tamanho de fonte do sistema
B. Só o básico (contraste e áreas de toque), sem teste com leitor de tela
C. Nenhuma exigência específica além da paridade com o app atual
X. Other (please specify)

[Answer]: B

## Q7. [Produto] Idiomas

O plano GSD pede português (padrão) e inglês (FOUND-11). Quais idiomas a primeira versão deve ter?

A. Português e inglês, como no plano GSD
B. Só português nesta primeira versão
X. Other (please specify)

[Answer]: B

## Q8. [Produto] Caminho principal do usuário novo

Qual é o caminho que um corredor novo faz até o valor principal do app?

A. Login → onboarding (O0–O12, termina na Semana 1 do plano) → chat com o coach
B. Login → chat direto; o onboarding fica para depois, dentro do app
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Q1: o documento de design é a referência para login, onboarding, chat, plano e eventos; os wireframes aqui cobrem só o que falta (configurações e integrações, assinatura e RunPoints, treino, WhatsApp, lista de espera, alerta de integração), mais um mapa de todas as telas.
- Q2: navegação igual ao app atual, com o chat como tela inicial e o menu lateral para as outras áreas, sem barra de abas.
- Q3: mesma identidade visual do app atual (cores, fontes Manrope e Poppins, espaçamentos), com componentes Material 3.
- Q4: tema escuro por padrão, com opção de trocar para claro.
- Q5: só celulares, iOS e Android, na vertical.
- Q6: acessibilidade básica (contraste e áreas de toque), sem teste com leitor de tela.
- Q7: só português nesta primeira versão; o inglês do plano GSD (FOUND-11) fica de fora.
- Q8: caminho do usuário novo: login → onboarding (O0–O12, até a Semana 1) → chat.

- Looks correct
- Request changes

[Answer]: Looks correct
