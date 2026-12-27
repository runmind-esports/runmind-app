# Unidades de trabalho — app RunMind em Flutter

Fontes:
- `inception/domain-design/components.md`: os 18 blocos e as 26 entidades;
- `inception/domain-design/decisions.md`: ADR-001 a ADR-010;
- `inception/requirements-analysis/requirements.md`: FR1–FR12 e NFR1–NFR10, com as correções de escopo do Domain Design;
- `inception/user-stories/stories.md`: US1.1–US12.1;
- `inception/refined-mockups/mockups.md` e `interaction-spec.md`;
- as respostas Q1–Q8 de `units-generation-questions.md`.

Esta etapa define o que cada unidade é e do que ela depende. A ordem de entrega fica para o Delivery Planning.

## Como as unidades foram cortadas

- **Corte:** uma unidade por capacidade do corredor, sobre uma unidade de base [Q1]. As capacidades pequenas ficam com a vizinha: Plano com Triagem, Assinatura com Consumo, Conta com WhatsApp [Q2].
- **Primeira unidade:** é o walking skeleton. Ela leva a base do app, o login com Google e uma mensagem ao coach de ponta a ponta [Q3]. Cada capacidade seguinte também começa por uma fatia mínima de ponta a ponta, como pedem `team.md` e `project.md`.
- **Backend:** cada uma das duas exceções (C-T1) tem a sua unidade de serviço no `runmid-api` [Q4]. O backend não muda em mais nada.
- **Web:** os arquivos de associação de domínio e a política de privacidade formam uma unidade da web [Q5].
- **Lojas:** o que vai junto com o binário é uma unidade de empacotamento. A promoção do rollout fica para a fase de Operação [Q7].
- **Repositório do app:** o código novo fica no `runmind-app-flutter`, e a u1 troca o código atual pelo novo [Q8].
- **Dependências:** uma unidade só depende de outra quando o código ou os testes dela precisam do código da outra [Q6].
- **Rotas:** cada unidade de tela registra a própria rota no roteador do AppShell, criado na u1. Por isso a u1 não depende das unidades de tela.

## Tabela de unidades

| Unit ID | Directory | Tipo | Blocos (components.md) | Repositórios prováveis | Implantação | Tamanho |
|---|---|---|---|---|---|---|
| U1 | u1-esqueleto | ui | AppShell, DesignSystem, AppPreferences, Session, NetworkCore, ProviderReturns; Login (só Google); Chat (só enviar e receber) | runmind-app-flutter | embutida no app | XL |
| U2 | u2-login | ui | Login (Strava, Garmin, Apple, erros, reautenticação) | runmind-app-flutter | embutida no app | M |
| U3 | u3-api-apple | service | — (backend) | runmid-api | serviço no Cloud Run | S |
| U4 | u4-api-compras | service | — (backend) | runmid-api | serviço no Cloud Run | L |
| U5 | u5-web-associacao | packaging | — (web) | runmid-app | arquivos servidos pela web | S |
| U6 | u6-integracoes | ui | Integrations | runmind-app-flutter | embutida no app | M |
| U7 | u7-onboarding | ui | Onboarding | runmind-app-flutter | embutida no app | L |
| U8 | u8-chat | ui | Chat | runmind-app-flutter | embutida no app | L |
| U9 | u9-plano-triagem | ui | TrainingPlan, Triage | runmind-app-flutter | embutida no app | M |
| U10 | u10-eventos | ui | Events | runmind-app-flutter | embutida no app | S |
| U11 | u11-atividades | ui | Activities | runmind-app-flutter | embutida no app | M |
| U12 | u12-assinatura-consumo | ui | Subscription, Consumption | runmind-app-flutter | embutida no app | L |
| U13 | u13-conta-whatsapp | ui | Account, WhatsApp | runmind-app-flutter | embutida no app | M |
| U14 | u14-publicacao-lojas | packaging | — (binário e lojas) | runmind-app-flutter | arquivos do binário e das lojas | M |

O app sai como um binário só por sabor: as unidades `ui` são partes dele. As unidades de serviço sobem no Cloud Run sozinhas, antes da janela de rollout, porque o backend fica congelado durante a janela (C-O2). A unidade da web sai com o deploy da web.

## Unidades

### U1 — u1-esqueleto (ui, XL)

**O que entrega:** a base do app e a primeira fatia que roda de ponta a ponta: abrir o app, entrar com Google e trocar uma mensagem com o coach.

**Responsabilidades:**
- **AppShell:**
  - sabores `prod` e `staging`, com a faixa STAGING;
  - roteador com a guarda de sessão e de perfil;
  - menu lateral com as rotas vazias que as outras unidades preenchem;
  - casca de Configurações, com as abas que as unidades preenchem;
  - tela M1 de atualização obrigatória no HTTP 426;
  - Sentry com versão, build e sabor, sem tokens (FR1.1, FR1.5, FR1.8, FR4.1).
- **DesignSystem:**
  - tema claro e escuro com os tokens da web;
  - componentes `StatusBanner` e `ConfirmDialog`, e os estados carregando, vazio e erro;
  - rótulos de acessibilidade;
  - ARB PT-BR e EN, sem string fixa no código (FR1.6, FR1.7, NFR6, NFR10).
- **AppPreferences:** tema (Sistema, Claro, Escuro) e idioma, guardados no aparelho e aplicados na hora (ADR-010).
- **Session:**
  - tokens só no Keychain/Keystore;
  - perfil lido do JWT;
  - renovação única no `cara-cracha` (10 × 401 → 1 refresh) e aviso de sessão encerrada (FR1.3, FR1.4, FR2.6, ADR-009).
- **NetworkCore:**
  - clientes para `runmid-api`, `chat-agent` e `backoffice`;
  - JWT injetado em toda chamada;
  - repetição depois da renovação;
  - `REAUTH_REQUIRED` tipado;
  - tempos limite de 30 s (120 s no chat);
  - erros tipados e o sinal de 426.
- **ProviderReturns:**
  - escuta do esquema `runmind://`;
  - fluxos pendentes com validade de 5 minutos (ADR-002).
- **Login (só Google):** URL pedida a `/api/v1/auth/google`, aberta no navegador do sistema, e tokens gravados na Session (FR2.2).
- **Chat mínimo:** enviar uma mensagem a `POST /api/v1/chat/message` e mostrar a resposta como texto (FR4.3).
- **Checagens locais:**
  - `make version-gate`, para o número de build ficar acima do último build Capacitor (FR1.2);
  - o script de testes e cobertura com piso de 60%, mais `flutter analyze` (NFR5).

**Notas:**
- O primeiro passo troca o código atual do `runmind-app-flutter` pelo novo; o histórico antigo continua no git [Q8].
- **Retorno do Google (R-01 do Domain Design):** o backend devolve o login do Google por `runmind://` sem `state` e com os tokens na URL. O Contract Design decide como o ProviderReturns aceita esse retorno sem mudar o backend. A regra mínima é aceitar só com um fluxo do Google pendente e nos 5 minutos, e nunca levar a URL para log.
- Testes da lógica antes da implementação (`team.md`, Testing Posture): renovação única, guarda de rotas, 426 e casamento de fluxos.

### U2 — u2-login (ui, M)

**O que entrega:** o login completo e a reautenticação.

**Responsabilidades:**
- **Strava:** URL com `state` e troca do código em `/api/v1/auth/strava`.
- **Garmin:** PKCE e troca em `POST /api/v1/auth/garmin` (R-05 do Domain Design).
- **Apple, só no iOS:** o `identityToken` vai para `/api/v1/auth/apple`.
- **Ordem e aparência:** ordem dos botões por plataforma e carregamento próprio por botão.
- **Falhas:** tela L6 em cancelamento, falha ou 5 minutos sem retorno.
- **Sair:** confirmação, limpeza da sessão e cancelamento das requisições em curso.
- **Reautenticação:** em `REAUTH_REQUIRED`, pede um login novo e retoma a ação, que a Conta e o WhatsApp usam (FR2.1, FR2.3–FR2.5, FR2.7, FR2.9, FR2.10).

**Notas:**
- O retorno de Strava e Garmin depende dos arquivos da U5 em `runmind.com.br`.
- O Apple depende da U3 no ar.
- Os testes usam dublês e não precisam das duas.
- **A confirmar:** se o Garmin aceita PKCE com o `redirect_uri` da web (open item do Domain Design).
- Não há aviso W14: não existem usuários do Capacitor (ADR-008).

### U3 — u3-api-apple (service, S)

**O que entrega:** `POST /api/v1/auth/apple` no `runmid-api`, a primeira exceção de backend (C-T1, FR2.4).

**Responsabilidades:**
- validar o `identityToken` da Apple;
- criar ou achar a conta;
- devolver os mesmos tokens do `cara-cracha` que os outros logins devolvem.

**Notas:**
- O Contract Design escreve o contrato mínimo: corpo, resposta e erros (R-02 do Domain Design).
- O deploy no Cloud Run sai antes da janela de rollout (C-O2).
- Credenciais da Apple só em segredo do Google Cloud, nunca no código (C-T3).

### U4 — u4-api-compras (service, L)

**O que entrega:** `POST /api/v1/subscriptions/verify` e o recebimento das notificações da App Store e do Google Play no `runmid-api`, a segunda exceção de backend (FR9.2).

**Responsabilidades:**
- validar compra e restauração junto à loja;
- tratar compras repetidas pelo `transactionId`, sem duplicar nada;
- atualizar o tier lido em `/api/v1/subscriptions/user/me/tier`;
- processar renovação, cancelamento e reembolso vindos das lojas.

**Notas:**
- O Contract Design escreve o contrato mínimo: corpo, resposta, erros e a repetição pelo `transactionId` (R-02).
- Segredos das lojas só no Google Cloud.
- Deploy antes da janela de rollout.

### U5 — u5-web-associacao (packaging, S)

**O que entrega:** as mudanças da web para o app nativo (FR8.5, FR12.2).

**Responsabilidades:**
- **Arquivos de associação:** `apple-app-site-association` e `assetlinks.json` em `runmind.com.br` e `staging.runmind.com.br`, reivindicando `/auth/strava/callback` e `/auth/garmin/callback` (ADR-003).
- **Política de privacidade:** atualizar a lista do que o app lê. Saúde saiu da v1 (ADR-007), então a lista deixa de citar dados de Saúde.

**Notas:**
- Sai com o deploy da web antes do primeiro envio às lojas.
- Sem o app instalado, as páginas de callback da web seguem funcionando.

### U6 — u6-integracoes (ui, M)

**O que entrega:** os cartões de Strava e Garmin na aba Integrações (FR8.1, FR8.3, FR8.4).

**Responsabilidades:**
- `IntegrationCard` com os estados desconectado, conectando, conectado e falhou, com "Tentar de novo" em falha ou depois de 30 s;
- conexão no navegador do sistema, com o fluxo registrado no ProviderReturns;
- troca do código em `/strava/token` e `/garmin/token`;
- estado lido de `/strava/status` e `/garmin/status`;
- desconexão com confirmação;
- informar às outras unidades se há integração conectada.

**Notas:**
- Saúde não entra (ADR-007).
- O retorno pelo domínio depende da U5 em produção.

### U7 — u7-onboarding (ui, L)

**O que entrega:** os passos O0–O12, sempre no tema escuro (FR3.1–FR3.5).

**Responsabilidades:**
- rascunho com retomada na primeira pergunta sem resposta;
- payload de `POST /api/v1/training/profile`, igual ao da web (teste golden);
- passo "Conectar apps" com os cartões da U6 e o provedor do login já conectado;
- teste de 3 km com a opção de pular;
- erro com "Tentar de novo", mantendo as respostas;
- no fim, a Semana 1 no chat;
- a regra "conta tem perfil", que a guarda de rotas da U1 consulta.

### U8 — u8-chat (ui, L)

**O que entrega:** o chat completo, sobre o envio mínimo da U1 (FR4.1–FR4.8).

**Responsabilidades:**
- lista paginada de conversas, que rola sem travar com 500 itens;
- abrir, criar, renomear e excluir conversas;
- projetos com ícone (C10–C12);
- blocos da resposta como widgets nativos, com renderizador restrito para tipo desconhecido;
- anexo de imagem validado antes de ir por `/message/attachments`;
- "Não enviada" com "Tentar de novo";
- cartão de limite C8 com "Ver planos", que navega pela rota dos planos;
- alerta de integração W13, que não volta depois de dispensado.

**Notas:**
- "Ver planos" usa o nome da rota, não o código da U12. Por isso não há dependência de código com a U12 (R-03 do Domain Design).

### U9 — u9-plano-triagem (ui, M)

**O que entrega:** Meu grupo, a semana do plano e o relato de dor (FR6.1–FR6.5).

**Responsabilidades:**
- grupo e calendário/semana (G6) de `/api/v1/corredor/grupo`;
- pular um dia futuro;
- refazer o teste de 3 km;
- dia readaptado com o planejado riscado, o ajustado e o motivo;
- dia pausado por triagem grave, com ícone e texto, não só cor.
- **Triagem:**
  - aviso clínico fixo;
  - envio a `POST /api/v1/corredor/triage`;
  - "Tentar de novo" mantendo o texto;
  - o texto nunca vai para log, Sentry nem para o aparelho (ADR-006).

### U10 — u10-eventos (ui, S)

**O que entrega:** a lista de provas de `GET /api/v1/events` (FR5.1–FR5.3).

**Responsabilidades:**
- cards de evento;
- skeleton, vazio, erro e puxar para atualizar;
- "Inscreva-se" abre no navegador externo.

### U11 — u11-atividades (ui, M)

**O que entrega:** as abas Dashboard, Semana e Histórico e o detalhe de atividade (FR7.1–FR7.3, ADR-004).

**Responsabilidades:**
- lista paginada de `GET /api/v1/strava/activities`;
- detalhe pela API v3 do Strava, com o token curto de `/api/v1/strava/access-token` guardado só em memória;
- gráficos semanais;
- histórico que aguenta 500 itens;
- "Conecte seu Strava" quando a U6 informa que não há conexão.

**Notas:**
- Só Strava, como no app atual (C-T5). As atividades do Garmin no backend ficam fora da v1 (R-04 do Domain Design).
- **A confirmar no Functional Design:** os campos que `/strava/activities` traz (open item do Domain Design).

### U12 — u12-assinatura-consumo (ui, L)

**O que entrega:** os planos com compra nativa, o tier, o código promocional e a aba Consumo (FR9.1–FR9.7).

**Responsabilidades:**
- produtos da loja com os product IDs de hoje e preço vindo da loja;
- compra pela folha nativa, com cada compra e restauração enviada a `/api/v1/subscriptions/verify`;
- tier lido só de `/api/v1/subscriptions/user/me/tier`;
- "Restaurar compras" com três resultados: sucesso, nenhuma assinatura ou falha;
- "Gerenciar assinatura" abre a tela da loja;
- código promocional, que mostra o motivo quando é inválido e mantém o texto;
- **Consumo:** `/api/v1/mana/status` no `chat-agent`, com saldo, máximo, renovação, gráfico de 7 dias e valor em texto, sem a palavra "mana".

**Notas:**
- **Integração:** o envio de compras depende da U4 no ar; os testes usam dublês.
- **Sem restauração automática:** não há restauração automática no primeiro login (ADR-008).
- **A confirmar no Contract Design:** o endpoint `/mana/status` (R-05 do Domain Design).

### U13 — u13-conta-whatsapp (ui, M)

**O que entrega:** a aba Conta e o cartão do WhatsApp (FR10.1–FR10.4, FR11.1, FR11.2).

**Responsabilidades:**
- **Conta:**
  - foto, nome e provedor do login;
  - seletores de tema e idioma, ligados à AppPreferences da U1;
  - Privacidade e Termos no navegador do app;
  - versão e build no rodapé;
  - excluir conta com a W7: confirmação, aviso de que a assinatura na loja não é cancelada sozinha, `DELETE /api/v1/users/me`, reautenticação pela U2 e a tela L3.
- **WhatsApp:**
  - CTA com o token de `/api/v1/whatsapp/init-token`;
  - `wa.me`;
  - aparelho vinculado (um por conta);
  - desvincular com confirmação e reautenticação.

### U14 — u14-publicacao-lojas (packaging, M)

**O que entrega:** o que vai junto com o binário de produção nas duas lojas (FR12.1).

**Responsabilidades:**
- `PrivacyInfo.xcprivacy` cobrindo todos os SDKs;
- textos do Data Safety do Play;
- notas de revisão: sem ATT, Sign in with Apple no iOS, sem dados de Saúde;
- busca de `client_secret` e de segredos no APK e no IPA antes de cada envio (NFR2);
- passo a passo do build local a partir da tag (`team.md`, Deployment).

**Notas:**
- A promoção 7 dias Internal → 7 dias 20% → 100% e o desligamento do RevenueCat ficam para a fase de Operação [Q7].
- O critério de rollout (NFR7) e o desligamento do RevenueCat (FR12.4) perderam a referência, porque não há usuários do Capacitor. Os dois precisam ser revistos em NFR Requirements.
- As declarações de Saúde de FR12.1 saem, porque Saúde ficou fora da v1 (ADR-007).

## Telas e onde são construídas

| Tela ou controle (mockups.md, interaction-spec.md) | Unidade |
|---|---|
| M1 Atualização obrigatória, faixa STAGING, StatusBanner, ConfirmDialog, menu lateral C9, casca de Configurações | U1 |
| L1 (Google), L4, C2 com envio simples | U1 |
| L1 (Strava, Garmin, Apple), L6, Sair | U2 |
| W1/W2 e S1/S2 Integrações, IntegrationCard | U6 |
| O0–O12 | U7 |
| C1–C13, ChatComposer completo, C8, W13 | U8 |
| G1–G12 | U9 |
| E1–E4 | U10 |
| W9–W12 Treino | U11 |
| W3/S6–S9 Planos, W4/S10–S11, W5/S12–S14 Consumo | U12 |
| W6/S16 Conta, AppearanceSelector, W7/S17–S19, L3, W8/S2–S5 WhatsApp | U13 |

Saem do app nativo: W14 (ADR-008), S15 Instalar app e os estados de Saúde do IntegrationCard (ADR-007).
