# Mockups refinados — Reescrita do app RunMind em Flutter

Entradas usadas:
- `ideation/rough-mockups/wireframes.md` (telas W1–W14 e mapa de telas);
- `ideation/rough-mockups/user-flow.md` (fluxo principal e fluxos secundários);
- `inception/user-stories/stories.md` (US1.1–US12.1);
- `inception/requirements-analysis/requirements.md` (FR1–FR12, NFR1–NFR10);
- `inception/practices-discovery/team-practices.md`;
- as respostas desta etapa, em `refined-mockups-questions.md` (Q1–Q5).

Fidelidade (Q4): esta especificação em texto é de média fidelidade. Uma página HTML interativa de alta fidelidade mostra as telas novas ou alteradas (o link está no fim deste arquivo).

Referência visual: o design "Runmind Android: fluxo de telas" (https://claude.ai/artifact/PWYt9rrjjqfFwvDNEdj5bA), indicado pelo usuário nesta etapa. Ele desenha o app atual inteiro: L1–L6, O0–O12, C1–C13, G1–G12, E1–E4 e as Configurações S1–S19. Essas telas continuam como estão lá. Aqui elas recebem só o que muda no Flutter. Quando os wireframes e esse design divergem, vale o design (C-T5: o app atual vence).

### Telas W dos wireframes que já existem no design

| Wireframe | No design | O que muda no Flutter |
|-----------|-----------|-----------------------|
| W1, W2 Integrações | S1, S2 | Garmin nas duas plataformas; Saúde com o estado "Permissão negada"; Google Health sai |
| W3 Planos | S6–S9 | Compra pela loja em vez do checkout Stripe; preço vindo da loja; Restaurar compras |
| W4 Resultado da compra | S10, S11 | Modal ao fechar a folha da loja, sem "Continuar no navegador" |
| W5 Consumo | S12–S14 | O erro ganha o botão [ Tentar de novo ], que falta hoje (S13) |
| W6 Conta | S16 | Seletor de idioma, links legais e versão |
| W7 Excluir conta | S17–S19 | Aviso de que a assinatura na loja não é cancelada sozinha |
| W8 WhatsApp | S2–S5 | Sem mudança |
| (aba Instalar) | S15 | Sai do app nativo |
| W9–W12 Treino, W13, W14 | não existem | Telas novas, como nos wireframes |

### Tema por tela

No design atual, o tema segue o sistema, com duas exceções: o login (L1–L6) é sempre claro e o onboarding (O0–O12) é sempre escuro. A Q1 vale para o resto do app. As duas exceções continuam no Flutter.

## O que mudou desde os wireframes

| Tema | Wireframes | Agora | Fonte |
|------|------------|-------|-------|
| Tema | Escuro por padrão, chave "Tema escuro" | Segue o sistema; em Conta: Sistema / Claro / Escuro | Q1, FR1.6, AC1.2.2 |
| Idioma | Só português | PT-BR e EN, com seletor em Conta | Q3, FR1.7, FR10.1 |
| Acessibilidade | Básica | Verificação básica (4.5:1 e 48dp). O desenho já traz rótulos e estados que não dependem só de cor | Q2, Q5, NFR10 |
| Garmin | Só Android | iOS e Android | FR2.1 |
| Texto da W14 | "Google, Strava ou Apple" | Lista os provedores da plataforma: Google, Strava e Garmin, mais Apple no iOS | FR2.1, AC2.1.6 |
| Sem rede | Não definido | Faixa "Sem conexão" com [ Tentar de novo ], sem modo offline | Regra global de `stories.md` |

## Estados globais (valem para todas as telas)

| Estado | Como aparece | Origem |
|--------|--------------|--------|
| Carregando | Esqueleto no formato do conteúdo (shimmer), nunca uma tela branca. Depois de 30 s vira o estado de erro | Regra global de timeout (30 s) |
| Sem conexão | Faixa no topo: ícone de nuvem cortada, o texto "Sem conexão" e [ Tentar de novo ]. O que já estava na tela continua visível | Regra global offline |
| Erro do servidor | Faixa com ícone (!), o texto "Não foi possível carregar agora" e [ Tentar de novo ] | AC de erro de cada história |
| Atualização obrigatória | Tela cheia que bloqueia o resto do app: "Atualize o RunMind para continuar" e [ Abrir a loja ] | AC1.2.1, FR1.5 |
| Sessão vencida | Volta para L1 sem mensagem de erro técnico | US2.1 |
| Texto do servidor | Mensagens que vêm do servidor seguem em português, mesmo com o app em EN | Regra global de idioma |

## Telas por história

### US1.2 — Atualização obrigatória e aparência

**M1 Atualização obrigatória** (novo, tela cheia)
```
+--------------------------------------+
|                                      |
|            [logo RunMind]            |
|                                      |
|   Atualize o RunMind para continuar  |
|   Esta versao nao e mais suportada.  |
|                                      |
|   [      Abrir a loja         ]      |
+--------------------------------------+
```
- Não tem voltar nem menu: é a única ação possível (AC1.2.1).
- Se a loja não abrir, o botão continua ativo e o texto não muda.
- A11y: h1 "Atualize o RunMind para continuar". O foco começa no botão.

### US2.1 — Login (L1–L6, W14)

- **L1 Login:** mostra um botão por provedor, na ordem Google, Strava, Garmin e, no iOS, Apple. O botão da Apple segue a diretriz da Apple (preto no tema claro, branco no tema escuro). Cada botão tem o logo e o texto "Entrar com <provedor>".
- **L4 Processando:** spinner e "Conectando com <provedor>…". Depois de 30 s vai para L6.
- **L6 Erro:** "Não foi possível entrar com <provedor>" e [ Tentar de novo ], que volta para L1.
- **W14 Aviso de reescrita:** o texto é "O RunMind foi reescrito. Entre novamente com sua conta de sempre. Seus dados estão a salvo." e a linha seguinte lista os provedores da plataforma. Mostrar o aviso só para quem veio do app Capacitor continua em aberto (risco R-02 da revisão das histórias).

### US3.1 — Onboarding (O0–O12)

Sem mudança de layout em relação ao documento de design. Estados que faltavam:
- **Progresso:** uma barra no topo com "Passo n de 13" em texto.
- **Interrompido no meio:** ao reabrir, o app volta à primeira pergunta sem resposta, com as anteriores já preenchidas (resposta ao R-08). [assumption]
- **Erro ao salvar (O10c):** a faixa de erro com [ Tentar de novo ], mantendo as respostas na tela.

### US4.1 — Chat (C1–C13, W13)

- **C2/C5 Conversa:** as bolhas do corredor usam `bubble.user`. As do coach não têm fundo, no estilo do app atual.
- **Enviando:** o campo fica bloqueado e aparecem três pontos animados com o texto, para leitor de tela, "O coach está escrevendo". Depois de 120 s, a mensagem ganha "Não enviada" e [ Tentar de novo ].
- **C8 Limite diário:** cartão dentro da conversa com "Você usou todos os RunPoints desta sessão" e [ Ver planos ], que leva à W3.
- **W13 Alerta de integração:** sem mudança.
- **Anexos e projetos (C10–C12):** sem mudança de layout. O anexo que falha mostra (!) e "Falhou" ao lado do nome do arquivo.
- **Lista de conversas:** rola sem travar com 500 itens (R-07). A paginação vem do servidor.

### US5.1 — Eventos (E1–E4)

Sem mudança de layout. Estados: lista vazia ("Nenhuma prova por perto agora"), carregando e erro.

### US6.1 — Plano e Meu Grupo (G1–G12)

Sem mudança de layout. Estados que faltavam:
- semana sem plano leva a G3/G4;
- erro ao relatar dor (G8): mantém o que foi digitado e mostra [ Tentar de novo ];
- G10 Sinal grave: o ícone de alerta e o texto aparecem juntos, nunca só a cor vermelha.

### US7.1 — Treino (W9–W12)

Igual aos wireframes. O estado "Strava não conectado" leva à W1.

### US8.1 — Integrações (W1, W2)

- Cartões na ordem Strava, Saúde e Garmin. O Garmin aparece nas duas plataformas.
- A Saúde mostra "Apple Saúde" no iOS e "Health Connect" no Android.
- **Permissão de Saúde negada:** o cartão mostra "Permissão negada" e [ Abrir ajustes ].
- Os estados do cartão (W2) são desconectado, conectando, conectado e falhou. Cada um tem ícone e texto.

### US9.1 — Assinatura (W3, W4, W5, C8)

- **W3:** os preços vêm da loja. Durante o carregamento os cartões mostram esqueleto, sem preço fixo.
- **Restaurar compras:** pode terminar em três resultados:
  - sucesso: o modal W4 de sucesso;
  - sem compra anterior: "Nenhuma assinatura ativa encontrada";
  - falha: "Não foi possível restaurar agora" e [ Tentar de novo ] (R-06).
- **W5:** a barra mostra o valor também em texto ("62 de 100").

### US10.1 — Configurações e conta (W6, W7)

**W6 Conta, refinada**
```
+--------------------------------------+
| <  Configuracoes           (Conta)   |
+--------------------------------------+
| [foto]  Nome do corredor             |
|         entrou com Google            |
|                                      |
| Aparencia                            |
| Tema      ( Sistema | Claro | Escuro)|
| Idioma    ( Portugues | English )    |
|                                      |
| Legal                                |
| Politica de privacidade          ->  |
| Termos de uso                    ->  |
|                                      |
| [ Sair ]                             |
|                                      |
| Excluir minha conta                  |
| Versao 2.0.0 (build 123)             |
+--------------------------------------+
```
- **Tema:** controle segmentado com 3 opções. O padrão é Sistema (Q1).
- **Idioma:** controle segmentado com 2 opções. A troca vale na hora, sem reiniciar o app (Q3).
- **W7 Excluir conta, com assinatura ativa:** o texto avisa "Sua assinatura na loja não é cancelada automaticamente" e traz o link [ Gerenciar assinatura ] (R-03).
- Erro ao trocar o tema ou o idioma: não se aplica, porque a troca é local.

### US11.1 — WhatsApp (W8)

Igual aos wireframes.

### US1.1 e US12.1 — Mantenedor

Essas histórias não têm tela própria. A única tela ligada a elas é a M1, da US1.2.

## Responsivo

Só celular, na vertical (decisão da etapa Rough Mockups, Q5):
- Largura de referência: 360–430 pt. Abaixo de 360 pt, os cartões em grade (W9) passam para uma coluna.
- Fonte do sistema até 200%: os textos quebram linha e os botões crescem na altura, sem cortar o rótulo. Isso é coberto no desenho, mesmo sem teste com leitor de tela.
- Área segura: o conteúdo respeita o notch e a barra de gestos.

## Página HTML de alta fidelidade

Página "RunMind Flutter — mockups refinados": https://claude.ai/artifact/MnqLFgeFdDa9vxG6ovqApi (privada, só você vê). Ela segue o visual do design de referência, em quadros de 412×892. Os controles do painel trocam tema e plataforma.

| Quadro | O que mostra | Interativo |
|--------|--------------|------------|
| L1 Login + W14 | Botão da Apple no iOS e o aviso de reescrita na primeira abertura | Continuar fecha o aviso |
| C5 Conversa | Faixa "Sem conexão" e a mensagem "Não enviada" | Tentar de novo envia |
| S1 Integrações | Strava, Saúde (Apple Saúde ou Health Connect) e Garmin, com todos os estados do cartão | O botão de cada cartão percorre os estados |
| S6 Planos | Preço da loja, código promocional e Restaurar compras | — |
| S16 Conta | Tema Sistema, Claro ou Escuro; idioma Português ou English; links legais; excluir conta | Tema e idioma mudam a tela na hora |
| M1 Atualização | Bloqueio por HTTP 426 | — |

## Assumptions & Open Questions

- Onboarding interrompido retoma na primeira pergunta sem resposta. [assumption]
- A forma de identificar quem veio do app Capacitor (R-02) continua em aberto. Fica para o Domain Design.
- O Garmin no iOS depende do mesmo Universal Link em runmind.com.br que o Strava, e esse link ainda não existe.
