# Refined Mockups — perguntas

Entradas: `ideation/rough-mockups/wireframes.md` e `user-flow.md`, `inception/user-stories/stories.md` (US1.1–US12.1), `inception/requirements-analysis/requirements.md` e `inception/practices-discovery/team-practices.md`.

Algumas decisões dos wireframes foram superadas por etapas posteriores. O inglês com seletor (FR1.7, FR10.1) substitui o "só português" dos wireframes. O Garmin nas duas plataformas (FR2.1) muda o texto da W14. As perguntas abaixo cobrem os conflitos que ainda não foram resolvidos.

## Q1. [Design] Qual é o tema padrão do app?

Os wireframes decidiram "escuro por padrão, com opção de claro em Conta". O requisito FR1.6 e o critério AC1.2.2 dizem "segue o tema do sistema por padrão".

A. Segue o tema do sistema; em Conta o corredor escolhe Sistema, Claro ou Escuro
B. Escuro por padrão, como nos wireframes; em Conta há a chave de tema escuro
C. Segue o tema do sistema, sem opção de troca no app
X. Other (please specify)

[Answer]: A

## Q2. [Design] Qual o nível de acessibilidade?

Os wireframes decidiram acessibilidade básica: contraste 4.5:1 e áreas de toque de 48dp, sem teste com leitor de tela. O NFR10 e o AC1.2.4 pedem mais: rótulo de leitor de tela em todo botão, fonte do sistema em 200% sem cortar ações, e estado nunca indicado só por cor.

A. O que pede o NFR10, com uma passada de VoiceOver/TalkBack na rodada única em aparelho real antes do envio
B. O que pede o NFR10, sem teste com leitor de tela (verificado só por testes de widget com os rótulos)
C. Básica, como nos wireframes; o NFR10 é ajustado
X. Other (please specify)

[Answer]: C

## Q3. [Design] Onde fica o seletor de idioma?

A. Em Configurações > Conta, junto de Aparência
B. No primeiro acesso (antes do login), e depois em Configurações > Conta
C. O app segue o idioma do sistema e Configurações > Conta permite trocar
X. Other (please specify)

[Answer]: A

## Q4. [Design] Até que fidelidade vão os mockups?

As telas L, O, C, G e E já estão desenhadas no documento "Runmind fluxo de telas.html". Os wireframes desenharam só as telas novas (W1–W14), em baixa fidelidade.

A. Média fidelidade em texto das telas novas (W1–W14), com estados e acessibilidade; as telas do documento de design ficam como referência, recebendo só os estados e as anotações que faltam
B. Média fidelidade em texto de todas as telas, incluindo as do documento de design
C. Alta fidelidade interativa (página HTML) das telas principais, além da média fidelidade em texto
X. Other (please specify)

[Answer]: C

## Q5. [Design] A acessibilidade básica (Q2) contradiz o que já foi aprovado. Como resolver?

O requisito NFR10 e o critério AC1.2.4 de `stories.md`, os dois já aprovados, pedem rótulo de leitor de tela em todo botão, fonte do sistema em 200% sem cortar ações e estado nunca indicado só por cor. A resposta C de Q2 fica abaixo disso.

A. Manter a básica: os mockups seguem contraste 4.5:1 e áreas de 48dp, e o NFR10 e o AC1.2.4 são revistos quando a próxima etapa voltar a eles
B. Básica nos testes, mas os mockups já trazem rótulos e o estado nunca só por cor (custa pouco no desenho), sem teste com leitor de tela; o NFR10 fica como está
C. Voltar atrás e seguir o NFR10 inteiro
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- **Tema (Q1):** o app segue o tema do sistema por padrão; em Configurações > Conta o corredor escolhe Sistema, Claro ou Escuro. Isso substitui o "escuro por padrão" dos wireframes e segue o FR1.6 e o AC1.2.2.
- **Acessibilidade (Q2 + Q5):** a verificação é básica: contraste de 4.5:1 no texto, áreas de toque de pelo menos 48dp e nenhum teste com leitor de tela. Os mockups ainda trazem rótulos de leitor de tela em todo botão e estados que nunca dependem só de cor, e o NFR10 fica como está.
- **Idioma (Q3):** o seletor PT-BR/EN fica em Configurações > Conta, junto de Aparência. Isso substitui o "só português" dos wireframes.
- **Fidelidade (Q4):** uma página HTML interativa em alta fidelidade com as telas principais, além da especificação em texto de média fidelidade com estados e acessibilidade.
- **Outros ajustes vindos das etapas aprovadas:** Garmin nas duas plataformas, então o texto da W14 lista Google, Strava, Garmin e Apple no iOS; sem modo offline, com o estado "Sem conexão" e [ Tentar de novo ]; tempo limite de 30 s nas chamadas comuns e de 120 s no envio do chat; só celular, na vertical.
- **Suposição:** a página HTML usa os tokens do app atual (cores, Manrope e Poppins) e é publicada como artifact privado, com link para você revisar. [assumption]

- Looks correct
- Request changes

[Answer]: Looks correct
