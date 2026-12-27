# Perguntas — Units Generation

Contexto: o Domain Design aprovou 18 blocos (12 de capacidade e 6 de base) em `inception/domain-design/components.md`, com as decisões ADR-001 a ADR-010 em `decisions.md`. Esta etapa agrupa esses blocos em unidades de trabalho que o Construction constrói uma a uma, e diz o que depende do quê. A ordem de entrega (o que vai primeiro e por quê) fica para o Delivery Planning.

O time pede um walking skeleton em cada capacidade, e a primeira unidade precisa ser uma fatia mínima que funcione de ponta a ponta (team.md e project.md, `## Walking Skeleton`).

## Q1. [Arquitetura] Como cortar as unidades

Os 18 blocos podem virar unidades de jeitos diferentes. Isso decide o que cada unidade entrega e testa sozinha.

A. Por capacidade: uma unidade por capacidade do corredor (login, chat, plano, treino…), cada uma com seus dados, regras e telas, sobre uma unidade de base (Recommended)
B. Por área do produto: poucas unidades grandes (acesso, coach, treino, loja e conta)
C. Por camada: uma unidade de dados e rede, uma de regras e uma de telas
X. Other (please specify)

[Answer]: A

## Q2. [Arquitetura] Tamanho das unidades

Se as unidades forem por capacidade, algumas capacidades são pequenas (Consumo, WhatsApp, Triagem, Eventos). Juntar as pequenas com a vizinha reduz o número de unidades; separar deixa cada uma mudar sozinha.

A. Cerca de 14 unidades: capacidades pequenas juntas com a vizinha (Plano com Triagem, Assinatura com Consumo, Conta com WhatsApp) (Recommended)
B. Cerca de 18 unidades: uma por bloco de capacidade, sem juntar nenhuma
C. Cerca de 8 unidades: capacidades agrupadas em blocos maiores
X. Other (please specify)

[Answer]: A

## Q3. [Arquitetura] O que entra na primeira unidade (walking skeleton)

A primeira unidade precisa rodar de ponta a ponta antes das outras. Quanto mais ela cobre, mais contratos críticos ficam provados cedo (sessão no Keychain, renovação 10 × 401 → 1 refresh, HTTP 426, chat-agent); quanto menos cobre, mais rápido ela fica pronta.

A. Base do app (sabores, rotas, tema, sessão, rede, Sentry, tela M1) + login com Google + enviar uma mensagem ao coach e ver a resposta (Recommended)
B. Base do app + login com Google, sem chat; o chat começa na unidade dele
C. Só a base do app, sem login (abre, mostra a faixa STAGING e a tela M1)
X. Other (please specify)

[Answer]: A

## Q4. [Arquitetura] Onde ficam as duas mudanças de backend

O `runmid-api` ganha só duas coisas novas: o login com Apple (`/api/v1/auth/apple`) e a validação de compras (`/api/v1/subscriptions/verify`, que também recebe as notificações da App Store e do Google Play). Elas rodam no Cloud Run, separadas do app, e precisam estar no ar antes da janela de rollout, quando o backend fica congelado.

A. Duas unidades de serviço no `runmid-api`, uma para cada endpoint, separadas das unidades do app (Recommended)
B. Uma unidade de serviço só, com os dois endpoints
C. Dentro das unidades do app que as usam (Login e Assinatura), mexendo nos dois repositórios
X. Other (please specify)

[Answer]: A

## Q5. [Arquitetura] Mudanças na web (`runmid-app`)

Duas coisas mudam na web, não no app: os arquivos `apple-app-site-association` e `assetlinks.json` em `runmind.com.br` e `staging.runmind.com.br` (para o retorno de Strava e Garmin abrir o app, FR8.5) e a política de privacidade (FR12.2).

A. Uma unidade pequena de empacotamento no `runmid-app` com os dois arquivos de associação e o ajuste da política (Recommended)
B. Os arquivos de associação dentro da unidade de Integrações, e a política dentro da unidade de publicação nas lojas
C. Fora do Construction: o mantenedor faz na web à parte
X. Other (please specify)

[Answer]: A

## Q6. [Arquitetura] Dependências entre unidades

Unidades sem dependência entre si podem ser construídas ao mesmo tempo, cada uma testando com dublês (mocks) das outras. A dependência de dados (o grupo vem do onboarding, por exemplo) não precisa virar dependência de código.

A. Só dependências reais de código: uma unidade depende de outra apenas quando o código ou os testes dela precisam do código da outra (Recommended)
B. Seguir também as dependências de dados das histórias (Plano depois de Onboarding, Treino depois de Integrações), mesmo sem uso de código
X. Other (please specify)

[Answer]: A

## Q7. [Entrega] Publicação nas lojas (US12.1)

A história de lançamento tem duas partes: o que vai junto com o binário (`PrivacyInfo.xcprivacy`, Data Safety, notas de revisão, busca de `client_secret` no APK/IPA) e a promoção do rollout por degraus (7 dias Internal → 7 dias 20% → 100%), que é trabalho de operação.

A. Uma unidade de empacotamento para o que vai com o binário; a promoção do rollout fica para a fase de Operação (Recommended)
B. Tudo numa unidade de empacotamento, inclusive a promoção do rollout
C. Tudo fora do Construction, na fase de Operação
X. Other (please specify)

[Answer]: A

## Q8. [Entrega] Onde fica o código do app Flutter

A reescrita começa do zero: o código atual do `runmind-app-flutter` não é reaproveitado (requirements.md, Restrições). O time combinou que o repositório vai para o GitHub com push direto em `main` (team.md).

A. No mesmo repositório `runmind-app-flutter`: a primeira unidade troca o código atual pelo novo, e o histórico antigo fica no git (Recommended)
B. Num repositório novo, ao lado dos outros
C. No mesmo repositório, numa pasta nova, mantendo o código antigo ao lado até o fim
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Unidades por capacidade do corredor, sobre uma unidade de base (Q1: A).
- Cerca de 14 unidades: Plano com Triagem, Assinatura com Consumo e Conta com WhatsApp ficam juntas (Q2: A).
- A primeira unidade é o walking skeleton: base do app (sabores, rotas, tema, sessão, rede, Sentry, tela M1), login com Google e uma mensagem ao coach com a resposta (Q3: A).
- Duas unidades de serviço no `runmid-api`: uma para `/api/v1/auth/apple` e outra para `/api/v1/subscriptions/verify` com as notificações das lojas (Q4: A).
- Uma unidade de empacotamento no `runmid-app` com `apple-app-site-association`, `assetlinks.json` e o ajuste da política de privacidade (Q5: A).
- Uma unidade só depende de outra quando o código ou os testes dela precisam do código da outra; dependências de dados não viram aresta (Q6: A).
- Uma unidade de empacotamento para o que vai com o binário nas lojas; a promoção do rollout por degraus fica para a fase de Operação (Q7: A).
- O código novo fica no mesmo repositório `runmind-app-flutter`; a primeira unidade troca o código atual pelo novo (Q8: A).

- Looks correct
- Request changes

[Answer]: Looks correct
