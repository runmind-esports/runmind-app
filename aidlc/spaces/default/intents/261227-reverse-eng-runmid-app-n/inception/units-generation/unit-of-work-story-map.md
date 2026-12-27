# Mapa de histórias por unidade

Fontes: `inception/user-stories/stories.md` (US1.1–US12.1), `inception/requirements-analysis/requirements.md`, `inception/domain-design/components.md`, `unit-of-work.md`.

Toda unidade nomeada numa linha trata, no seu Functional Design, todos os critérios de aceite daquela história que lhe cabem. Os critérios que saíram de escopo no Domain Design (AC2.1.6, AC8.1.2, AC8.1.3 e a parte automática de AC9.1.3) ficam marcados como fora da v1 no Functional Design da unidade.

| História | Unit ID | Directory | Reached through |
|---|---|---|---|
| US1.1 | U1 | u1-esqueleto | — |
| US1.2 | U1 | u1-esqueleto | — |
| US2.1 | U1; U2; U3; U5 | u1-esqueleto; u2-login; u3-api-apple; u5-web-associacao | — |
| US3.1 | U7 | u7-onboarding | — |
| US4.1 | U1; U8 | u1-esqueleto; u8-chat | — |
| US5.1 | U10 | u10-eventos | — |
| US6.1 | U9 | u9-plano-triagem | — |
| US7.1 | U11 | u11-atividades | — |
| US8.1 | U6; U5 | u6-integracoes; u5-web-associacao | — |
| US9.1 | U12; U4 | u12-assinatura-consumo; u4-api-compras | — |
| US10.1 | U1; U13 | u1-esqueleto; u13-conta-whatsapp | — |
| US11.1 | U13 | u13-conta-whatsapp | — |
| US12.1 | U14; U5 | u14-publicacao-lojas; u5-web-associacao | existing: consoles da App Store Connect e do Google Play, e o build local a partir da tag |

Toda história com unidade de serviço ou de empacotamento também tem uma unidade `ui` na mesma linha, que constrói a tela.

- US2.1 tem a U2.
- US8.1 tem a U6.
- US9.1 tem a U12.
- US12.1 não tem tela própria (`mockups.md`, "US1.1 e US12.1 — Mantenedor"): o mantenedor a usa pelo build local e pelos consoles das lojas.

## Histórias em várias unidades

| História | Como se divide |
|---|---|
| US2.1 | **U1:** Google, sessão persistente e perfil do JWT (AC2.1.2 para Google, AC2.1.5 sem Sair). **U2:** os outros provedores, L6, 5 minutos, Sair, ausência de bloqueio e reautenticação (AC2.1.1–AC2.1.5, AC2.1.7, AC2.1.8). **U3:** o endpoint da Apple (AC2.1.3). **U5:** os arquivos de domínio para o retorno de Strava e Garmin (AC2.1.2). | — |
| US4.1 | **U1:** tela inicial, menu e envio mínimo (AC4.1.1, parte de AC4.1.3). **U8:** o resto (AC4.1.2–AC4.1.8). | — |
| US8.1 | **U6:** cartões e conexão (AC8.1.1, AC8.1.4, AC8.1.5). **U5:** arquivos de associação (AC8.1.6). | — |
| US9.1 | **U12:** loja, tier, restaurar, gerenciar, código e Consumo (AC9.1.1–AC9.1.7). **U4:** a validação e o tier no servidor (AC9.1.1, AC9.1.2, AC9.1.4). | — |
| US10.1 | **U1:** a casca com as quatro abas (AC10.1.1). **U13:** idioma, rodapé, links legais e exclusão (AC10.1.2–AC10.1.5). | — |
| US12.1 | **U14:** o que vai com o binário (AC12.1.1). **U5:** a política de privacidade (AC12.1.2). AC12.1.3 e AC12.1.4 (promoção do rollout e RevenueCat) ficam para a fase de Operação [Q7] e serão revistos em NFR Requirements. | — |

## Ordem dentro de cada unidade

Cada unidade segue o mesmo padrão (`team.md`, Testing Posture):

1. A fatia mínima de ponta a ponta da capacidade.
2. Em seguida, a lógica (domínio, estado e serviços), com o teste escrito antes da implementação.
3. Por fim, as telas, com testes de widget depois de prontas.

| Unidade | Ordem |
|---|---|
| U1 | 1. Sabores e roteador. 2. Session e NetworkCore (renovação única). 3. 426 e M1. 4. Login com Google. 5. Envio mínimo no chat. 6. Sentry, tema, ARB. 7. version-gate e script de cobertura |
| U2 | 1. Strava. 2. Garmin. 3. Apple. 4. Erros e 5 minutos. 5. Sair. 6. Reautenticação |
| U3 | 1. Validação do `identityToken`. 2. Conta e tokens. 3. Erros |
| U4 | 1. Validação de compra. 2. Repetição pelo `transactionId`. 3. Tier. 4. Notificações das lojas |
| U5 | 1. Arquivos de associação em staging. 2. Em produção. 3. Política de privacidade |
| U6 | 1. Strava conectar e estado. 2. Desconectar. 3. Garmin. 4. Falha e 30 s |
| U7 | 1. Perguntas e payload golden. 2. Envio e erro. 3. Conectar apps. 4. Teste de 3 km. 5. Semana 1 |
| U8 | 1. Conversas. 2. Blocos. 3. Erro e 120 s. 4. Limite. 5. Anexos. 6. Projetos. 7. Alerta de integração |
| U9 | 1. Grupo e semana. 2. Pular e refazer teste. 3. Readaptado. 4. Triagem. 5. Pausa por sinal grave |
| U10 | 1. Lista. 2. Estados. 3. Inscrição |
| U11 | 1. Lista e Dashboard. 2. Semana. 3. Histórico paginado. 4. Detalhe pelo Strava. 5. Sem Strava |
| U12 | 1. Produtos e compra. 2. Validação e tier. 3. Restaurar. 4. Gerenciar. 5. Código promocional. 6. Consumo |
| U13 | 1. Conta e seletores. 2. Links e versão. 3. Exclusão com reautenticação. 4. WhatsApp CTA. 5. Aparelho e desvínculo |
| U14 | 1. PrivacyInfo. 2. Data Safety. 3. Notas de revisão. 4. Busca de segredos no binário |

## Verificação de cobertura

- As 13 histórias (US1.1–US12.1) têm unidade.
- Todas as 14 unidades aparecem em pelo menos uma linha da tabela principal.
- Toda tela de `mockups.md` tem uma unidade que a constrói (tabela "Telas e onde são construídas" em `unit-of-work.md`).
