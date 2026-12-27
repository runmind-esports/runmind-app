# Wireframes — Reescrita do app RunMind em Flutter

Entradas: `intent-statement.md` (paridade total com o app atual, só o app, sem landing e Portal), `scope-document.md` (dentro e fora do escopo, ordem do plano GSD) e `intent-backlog.md` (14 capacidades). Respostas desta etapa em `rough-mockups-questions.md`.

Fonte das telas: a spec é o plano GSD do runmind-app-flutter. O documento "Runmind fluxo de telas.html" e o app atual (runmid-app) são referência de como é hoje (Q1). Por isso as telas que o documento de design já desenha são só citadas pelo código dele (L1, O3, C9...). Wireframes novos aqui só cobrem o que o documento não tem.

## Decisões de UI desta etapa

| Tema | Decisão | Fonte |
|------|---------|-------|
| Navegação | Igual ao app atual: o chat é a tela inicial e o menu lateral (C9) leva às outras áreas. Não há barra de abas global. | Q2 |
| Identidade visual | A do app atual (cores, Manrope e Poppins, escala de espaçamento), com componentes Material 3 | Q3 |
| Tema | Escuro por padrão, com opção de trocar para claro em Configurações > Conta | Q4 |
| Aparelhos | Só celulares, iOS e Android, na vertical | Q5 |
| Acessibilidade | Básica: contraste mínimo de 4.5:1 no texto e áreas de toque de pelo menos 48dp. Não há teste com leitor de tela. | Q6 |
| Idioma | Só português nesta versão | Q7 |
| Caminho do usuário novo | Login → onboarding (O0–O12) → chat | Q8 |

## Mapa de telas (arquitetura da informação)

```
[Abertura]
   |
   +--> [W14 Aviso "RunMind foi reescrito"] (so na 1a abertura apos migrar)
   |
   v
[Login L1..L6] ----(conta nova)----> [Onboarding O0..O12] --+
   |                                                         |
   +----(conta existente)------------------------------------+
                                                             v
                                  [Chat C1..C8, C10..C13]  <- tela inicial
                                     |
                                     +-- [W13 Alerta de integracao] (dialogo)
                                     |
                                  [Menu lateral C9]
                                     |
       +--------------+--------------+--------------+----------------+
       |              |              |              |                |
       v              v              v              v                v
  [Plano / Meu    [Treino]       [Eventos       [Configuracoes]  [Conversas e
   Grupo G1..G12]  W9 Dashboard   E1..E4]        W1 Integracoes    projetos
   (inclui         W10 Semana                    W3 Planos         C10..C12]
   triagem         W11 Historico                 W5 Consumo
   G8..G10)        W12 Treino do dia             W6 Conta
```

<!-- Text fallback: a abertura leva ao login, com o aviso de reescrita antes só na primeira abertura depois da migração. Conta nova passa pelo onboarding, conta existente vai direto ao chat. O chat é a tela inicial. Pelo menu lateral do chat se chega a Plano/Meu Grupo, Treino (Dashboard, Semana, Histórico, Treino do dia), Eventos, Configurações (Integrações, Planos, Consumo, Conta) e às conversas e projetos. -->

Cobertura do backlog (`intent-backlog.md`):

| # | Capacidade | Telas |
|---|------------|-------|
| 1 | Fundação | Tema, tokens e base de navegação comuns a todas as telas |
| 2 | Login social | L1–L6 (documento de design), W14 |
| 3 | Chat | C1–C13 (documento de design) |
| 4 | Eventos | E1–E4 (documento de design) |
| 5 | Plano de treino | G1–G12 (documento de design) |
| 6, 7, 8 | Strava, Saúde, Garmin | O9 (documento de design), W1, W2, W9 |
| 9 | Assinatura, RunPoints, códigos promocionais | W3, W4, W5, C8 (documento de design) |
| 10 | Treino, configurações, onboarding, links legais | W6, W7, W9–W12, O0–O12 (documento de design) |
| 11 | Meu Grupo | G1–G12 (documento de design) |
| 12 | Lista de espera, alerta de integração, triagem | W13, G8–G10 (documento de design); lista de espera em aberto (ver abaixo) |
| 13 | WhatsApp | W8 |
| 14 | Lançamento | Nenhuma tela própria |

## Telas novas (baixa fidelidade)

Convenções: `[ Botão ]` é uma ação; `( )` é um campo ou chip; `<` é voltar. Cada tela lista os seus estados e traz uma linha de acessibilidade com o título principal (h1), as regiões e o primeiro ponto de foco.

### W1 Configurações — Integrações

```
+--------------------------------------+
| <  Configuracoes                     |
| (Integracoes)(Planos)(Consumo)(Conta)|
+--------------------------------------+
| Integracoes                          |
|                                      |
| +----------------------------------+ |
| | [logo] Strava       Conectado  v | |
| | Seu historico de corridas vem    | |
| | junto, sem digitar nada          | |
| |                 [ Desconectar ]  | |
| +----------------------------------+ |
| +----------------------------------+ |
| | [logo] Saude (Health / Health    | |
| |        Connect)                  | |
| | O plano da semana se ajusta ao   | |
| | que voce realmente treinou       | |
| |                    [ Conectar ]  | |
| +----------------------------------+ |
| +----------------------------------+ |
| | [logo] Garmin                    | |
| |                    [ Conectar ]  | |
| +----------------------------------+ |
|                                      |
| WhatsApp                             |
| +----------------------------------+ |
| | W8 cartao do dispositivo         | |
| +----------------------------------+ |
+--------------------------------------+
```

- As abas dentro de Configurações seguem as do app atual: Integrações, Planos, Consumo e Conta. A aba "Instalar" do app atual sai (ver suposições).
- Estados:
  - carregando: esqueleto dos cartões;
  - erro: faixa "Não foi possível carregar suas integrações" com botão [ Tentar de novo ];
  - integração que não existe na plataforma: o cartão não aparece (Saúde usa HealthKit no iOS e Health Connect no Android).
- Acessibilidade: h1 "Configurações", h2 por seção. Regiões: cabeçalho com voltar e abas, conteúdo principal. Primeiro foco no botão voltar.

### W2 Cartão de integração — estados

```
+----------------------------------+   +----------------------------------+
| [logo] Strava                    |   | [logo] Strava                    |
|                 [ Conectar ]     |   |   ...  Conectando (spinner)      |
+----------------------------------+   +----------------------------------+
  desconectado                           voltando do navegador

+----------------------------------+   +----------------------------------+
| [logo] Strava   (ok) Conectado   |   | [logo] Strava  (!) Falhou        |
| Ultima sincronizacao: hoje 08:12 |   | Nao conseguimos conectar.        |
|                 [ Desconectar ]  |   |                [ Tentar de novo ]|
+----------------------------------+   +----------------------------------+
  conectado                              erro
```

- [ Desconectar ] abre uma confirmação: "Desconectar o Strava? Suas corridas param de chegar ao coach." com [ Cancelar ] e [ Desconectar ].
- Os estados não dependem só de cor: cada um tem ícone e texto.
- Acessibilidade: o cartão é um grupo com o nome do serviço como rótulo. O status vem em texto ao lado do ícone.

### W3 Configurações — Planos

```
+--------------------------------------+
| <  Configuracoes          (Planos)   |
+--------------------------------------+
| Seu plano: Gratuito                  |
| Evolua pro Premium                   |
|                                      |
| +----------------------------------+ |
| | Gratuito          Plano atual    | |
| | Sem cobranca                     | |
| +----------------------------------+ |
| +----------------------------------+ |
| | Premium        (Mais popular)    | |
| | R$ xx /mes  Cobrado mensalmente  | |
| |                 [ Assinar Pro ]  | |
| +----------------------------------+ |
| +----------------------------------+ |
| | Semestral      (Melhor oferta)   | |
| | R$ xx /mes                       | |
| |                 [ Assinar ]      | |
| +----------------------------------+ |
|                                      |
| Tem um codigo promocional?           |
| ( codigo           ) [ Aplicar ]     |
|                                      |
| Restaurar compras                    |
+--------------------------------------+
```

- Os preços vêm da loja (App Store ou Google Play) e não ficam fixos na tela.
- Estados:
  - carregando os preços: esqueleto nos cartões;
  - loja indisponível: "Não foi possível carregar os planos agora" e [ Tentar de novo ];
  - código promocional inválido: mensagem abaixo do campo;
  - código aplicado: confirmação abaixo do campo.
- Acessibilidade: h1 "Planos", h2 por cartão de plano. Primeiro foco no voltar. O plano atual é indicado em texto, não só pelo destaque.

### W4 Compra — resultado

```
+--------------------------------------+   +--------------------------------------+
|              (ok)                    |   |              (!)                     |
|   Voce agora e Premium               |   |   A compra nao foi concluida         |
|   Desbloqueie o proximo nivel do     |   |   Nada foi cobrado. Tente de novo    |
|   seu coach IA.                      |   |   ou escolha outro plano.            |
|         [ Ir para o chat ]           |   |   [ Tentar de novo ]  [ Fechar ]     |
+--------------------------------------+   +--------------------------------------+
  sucesso (modal)                            erro ou cancelada (modal)
```

- A compra abre a folha nativa da loja. Este modal só aparece quando ela fecha.
- Restaurar compras usa o mesmo modal de sucesso, ou a mensagem "Nenhuma assinatura ativa encontrada".
- Acessibilidade: o modal tem título h2 e o foco vai para o botão principal ao abrir.

### W5 Configurações — Consumo (RunPoints)

```
+--------------------------------------+
| <  Configuracoes         (Consumo)   |
+--------------------------------------+
| Consumo                              |
|                                      |
| RunPoints da sessao                  |
| [##########--------]  62 de 100      |
| Limite reinicia em 3h 20min          |
|                                      |
| [ Ver planos ]                       |
+--------------------------------------+
```

- O texto da tela usa "RunPoints". O termo "mana" não aparece na UI (PNTS-03 do plano GSD).
- Estados:
  - carregando: esqueleto da barra;
  - limite atingido: barra cheia, "Você usou todos os RunPoints desta sessão" e [ Ver planos ], ligado à tela C8 Limite diário do chat;
  - erro: faixa com [ Tentar de novo ].
- Acessibilidade: h1 "Consumo". A barra traz o valor em texto ("62 de 100"), não só no preenchimento.

### W6 Configurações — Conta

```
+--------------------------------------+
| <  Configuracoes           (Conta)   |
+--------------------------------------+
| Conta                                |
| [foto]  Nome do corredor             |
|         entrou com Google            |
|                                      |
| Aparencia                            |
| Tema escuro                  [ on ]  |
|                                      |
| Legal                                |
| Politica de privacidade          ->  |
| Termos de uso                    ->  |
|                                      |
| [ Sair ]                             |
|                                      |
| Excluir minha conta                  |
|                                      |
| Versao 2.0.0 (build 123)             |
+--------------------------------------+
```

- Os links legais abrem `runmind.com.br` no navegador do sistema (Custom Tabs ou SFSafariVC). Essas páginas continuam na web.
- [ Sair ] pede confirmação.
- "Excluir minha conta" fica separado visualmente das outras ações e leva à W7.
- Acessibilidade: h1 "Conta", h2 por grupo (Aparência, Legal). A chave de tema tem o rótulo "Tema escuro".

### W7 Excluir conta

```
+--------------------------------------+
|   Excluir sua conta?                 |
|   Seus dados de treino, conversas e  |
|   integracoes serao apagados. Isso   |
|   nao pode ser desfeito.             |
|                                      |
|   [ Cancelar ]   [ Excluir conta ]   |
+--------------------------------------+
```

- Se o servidor pedir um login novo antes de excluir, o app leva ao login do mesmo provedor e volta para esta confirmação. É assim que funciona hoje no app atual.
- Estados: excluindo (botão com spinner), erro ("Não foi possível excluir agora") e concluído (volta para L1 e mostra L3 "conta excluída" do documento de design).
- Acessibilidade: diálogo com h2. O foco inicial vai para [ Cancelar ], a opção segura.

### W8 WhatsApp — dispositivo

```
+----------------------------------+   +----------------------------------+
| [logo] WhatsApp                  |   | [logo] WhatsApp   (ok) Vinculado |
| Converse com o coach pelo        |   | +55 11 9xxxx-1234                |
| WhatsApp                         |   |                                  |
|        [ Abrir no WhatsApp ]     |   |                [ Desvincular ]   |
+----------------------------------+   +----------------------------------+
  sem dispositivo                        vinculado
```

- [ Abrir no WhatsApp ] abre o app do WhatsApp com a conversa do RunMind. O QR code do app web não tem sentido no celular e não aparece.
- Só um dispositivo pode ficar vinculado por vez, como no app atual.
- [ Desvincular ] abre uma confirmação. Se o servidor pedir um login novo, segue o mesmo caminho da W7.
- Estados: WhatsApp não configurado no servidor (o cartão some), limite de tentativas ("Tente de novo em alguns minutos") e erro.
- Acessibilidade: o cartão é um grupo com o rótulo "WhatsApp" e o status em texto.

### W9 Treino — Dashboard

```
+--------------------------------------+
| <  Treino                            |
| (Dashboard) (Semana) (Historico)     |
+--------------------------------------+
| Ultima atividade                     |
| +----------------------------------+ |
| | Corrida - ontem  8,2 km  42:10   | |
| | ritmo 5:08/km   FC media 152     | |
| +----------------------------------+ |
| +--------------+ +-----------------+ |
| | Km na semana | | Treinos feitos  | |
| | 24,5         | | 3 de 4          | |
| +--------------+ +-----------------+ |
+--------------------------------------+
```

- A área Treino mantém as três abas internas do app atual: Dashboard, Semana e Histórico. Elas valem só dentro dessa área, não para o app inteiro.
- Estados:
  - Strava não conectado: "Conecte seu Strava para ver seus treinos" e [ Conectar Strava ], que leva à W1;
  - sem atividades: "Nenhuma atividade recente";
  - carregando: esqueleto;
  - erro: faixa com [ Tentar de novo ].
- Acessibilidade: h1 "Treino", h2 por cartão. As abas internas têm rótulo em texto.

### W10 Treino — Semana

```
+--------------------------------------+
| <  Treino              (Semana)      |
+--------------------------------------+
|  <  Semana 3 - 22 a 28 dez  >        |
| Resumo: 24,5 de 32 km                |
| +----------------------------------+ |
| | Seg  Rodagem 6 km        (ok)    | |
| | Ter  Descanso                    | |
| | Qua  Intervalado 8x400   (ok)    | |
| | Qui  Rodagem 8 km        hoje    | |
| | ...                              | |
| +----------------------------------+ |
+--------------------------------------+
```

- Ao tocar num dia, abre a W12.
- Estados: semana sem plano (leva ao fluxo G3/G4 do documento de design), carregando e erro.
- Acessibilidade: h1 "Semana". As setas de semana anterior e próxima têm rótulos em texto. Cada dia é um item tocável de pelo menos 48dp.

### W11 Treino — Histórico e detalhe da atividade

```
+--------------------------------------+   +--------------------------------------+
| <  Treino           (Historico)      |   | <  Corrida - 26 dez                  |
| ( Todos )( Corrida )( Mes v )        |   | 8,2 km  42:10  5:08/km               |
| +----------------------------------+ |   | Parciais                             |
| | 26 dez  Corrida  8,2 km  42:10   | |   | km 1  5:12 | km 2  5:05 | ...      |
| | 24 dez  Corrida  6,0 km  31:40   | |   | Zonas de FC                          |
| | ...                              | |   | Z1 ##  Z2 #####  Z3 ###  ...         |
| +----------------------------------+ |   +--------------------------------------+
+--------------------------------------+
  lista com filtros                          detalhe (parciais e zonas de FC)
```

- Estados: lista vazia com filtro ativo ("Nenhuma atividade com esses filtros" e [ Limpar filtros ]), carregando mais ao rolar, e erro.
- Acessibilidade: h1 "Histórico" e, no detalhe, h1 com a data da atividade. A tabela de parciais é lida linha a linha, e as zonas de FC trazem os valores em texto.

### W12 Treino do dia

```
+--------------------------------------+
| <  Quinta - Rodagem 8 km             |
+--------------------------------------+
| Resumo do treino                     |
| Aquecimento   10 min leve            |
| Principal     8 km a 5:30/km         |
| Desaquecimento 5 min                 |
|                                      |
| [ Falar com o coach sobre o treino ] |
+--------------------------------------+
```

- O botão abre o chat com o treino como contexto.
- Estados: treino concluído (mostra a atividade feita ao lado do previsto), carregando e erro.
- Acessibilidade: h1 com o nome do treino, h2 por parte.

### W13 Alerta de integração (diálogo no chat)

```
+--------------------------------------+
|   Conecte seus apps                  |
|   - Seu historico de corridas vem    |
|     junto, sem digitar nada          |
|   - O plano da semana se ajusta ao   |
|     que voce realmente treinou       |
|   - Kili consegue analisar seus      |
|     treinos e tirar duvidas          |
|                                      |
|   [ Agora nao ]   [ Conectar ]       |
+--------------------------------------+
```

- Aparece sobre o chat quando o corredor não tem nenhuma integração ativa, como no app atual.
- [ Conectar ] leva à W1. [ Agora não ] fecha o diálogo.
- Acessibilidade: diálogo com h2. O foco inicial vai para [ Conectar ].

### W14 Aviso "RunMind foi reescrito" (só na primeira abertura)

```
+--------------------------------------+
|            [logo RunMind]            |
|   O RunMind foi reescrito            |
|   Entre novamente com Google,        |
|   Strava ou Apple. Seus dados estao  |
|   a salvo.                           |
|                                      |
|          [ Continuar ]               |
+--------------------------------------+
```

- Aparece uma única vez, para quem atualizou do app antigo e não tem sessão salva. Depois leva à L1 (AUTH-07 do plano GSD).
- Os provedores do texto seguem a plataforma: Google, Strava e Apple no iOS; Google, Strava e Garmin no Android (AUTH-08).
- Acessibilidade: h1 "O RunMind foi reescrito". Primeiro foco em [ Continuar ].

## Assumptions & Open Questions

- A aba "Instalar app" das Configurações do app atual serve para instalar o app web e não entra no Flutter, porque o corredor já está no app nativo. [assumption]
- O QR code do WhatsApp do app web não entra no Flutter. No celular, o cartão abre o WhatsApp direto. [assumption]
- A troca de tema fica em Configurações > Conta. O app atual tem um botão de tema, mas o lugar dele no Flutter não foi decidido nesta etapa. [assumption]
- Lista de espera (backlog item 12): no app atual ela só existe na landing page, dentro do modal "Faça parte do primeiro pelotão!", e a landing está fora do escopo. Não achei tela de lista de espera dentro do app logado, então fica em aberto se o item 12 tem alguma tela no Flutter.
- O idioma (só PT-BR, Q7) e a navegação por menu lateral (Q2) divergem do plano GSD (FOUND-11 e FOUND-08). O plano GSD vai precisar ser corrigido para refletir essas decisões.
