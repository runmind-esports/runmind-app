# Dependências entre unidades

Fontes:
- `unit-of-work.md`;
- `inception/domain-design/components.md`, com as arestas `depends_on` entre os blocos;
- `inception/domain-design/decisions.md`;
- `inception/requirements-analysis/requirements.md`;
- `inception/user-stories/stories.md`.

**Regra [Q6]:** uma unidade depende de outra só quando o código ou os testes dela precisam do código da outra. Dependências de dados entre histórias não viram aresta. Por exemplo, o grupo vem do onboarding, mas Plano e Onboarding não dependem um do outro. Backend e web também não viram aresta: as unidades do app testam com dublês. Esses casos aparecem como pontos de integração.

Este documento descreve só a topologia. Ele não escolhe uma ordem de construção nem um caminho crítico; isso é do Delivery Planning.

## Arestas

| Unidade | Depende de | Por quê (código usado) |
|---|---|---|
| U1 u1-esqueleto | — | Base; é a fatia que roda de ponta a ponta |
| U2 u2-login | U1 | Session, ProviderReturns, NetworkCore, DesignSystem e o Login do Google |
| U3 u3-api-apple | — | Outro repositório (`runmid-api`) |
| U4 u4-api-compras | — | Outro repositório (`runmid-api`) |
| U5 u5-web-associacao | — | Outro repositório (`runmid-app`) |
| U6 u6-integracoes | U1 | ProviderReturns, NetworkCore, DesignSystem |
| U7 u7-onboarding | U1, U6 | Guarda de perfil no AppShell; passo "Conectar apps" usa os cartões da U6 |
| U8 u8-chat | U1, U6 | Estende o chat mínimo da U1; o alerta de integração lê a U6 |
| U9 u9-plano-triagem | U1 | NetworkCore, DesignSystem, rota no AppShell |
| U10 u10-eventos | U1 | NetworkCore, DesignSystem, rota no AppShell |
| U11 u11-atividades | U1, U6 | "Conecte seu Strava" lê o estado da U6 |
| U12 u12-assinatura-consumo | U1 | NetworkCore, DesignSystem, aba na casca de Configurações |
| U13 u13-conta-whatsapp | U1, U2 | Reautenticação do Login (U2); Session e AppPreferences (U1) |
| U14 u14-publicacao-lojas | U2, U7, U8, U9, U10, U11, U12, U13 | Empacota o binário com todas as unidades de tela (U1 e U6 entram por elas) |

```mermaid
flowchart TD
  U1[U1 esqueleto] --> U2[U2 login]
  U1 --> U6[U6 integrações]
  U1 --> U9[U9 plano e triagem]
  U1 --> U10[U10 eventos]
  U1 --> U12[U12 assinatura e consumo]
  U6 --> U7[U7 onboarding]
  U1 --> U7
  U6 --> U8[U8 chat]
  U1 --> U8
  U6 --> U11[U11 atividades]
  U1 --> U11
  U2 --> U13[U13 conta e WhatsApp]
  U1 --> U13
  U2 --> U14[U14 publicação nas lojas]
  U7 --> U14
  U8 --> U14
  U9 --> U14
  U10 --> U14
  U11 --> U14
  U12 --> U14
  U13 --> U14
  U3[U3 API Apple]
  U4[U4 API compras]
  U5[U5 web associação]
```

<!-- Texto alternativo: a seta vai de quem é usado para quem usa.
- U1 é usada por U2, U6, U7, U8, U9, U10, U11, U12 e U13.
- U6 é usada por U7, U8 e U11.
- U2 é usada por U13 e U14.
- U14 depende de todas as unidades de tela.
- U3, U4 e U5 não têm arestas. -->

## Bloco de arestas

```yaml
units:
  - name: u1-esqueleto
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: []
  - name: u2-login
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto]
  - name: u3-api-apple
    kind: service
    repos: [runmid-api]
    depends_on: []
  - name: u4-api-compras
    kind: service
    repos: [runmid-api]
    depends_on: []
  - name: u5-web-associacao
    kind: packaging
    repos: [runmid-app]
    depends_on: []
  - name: u6-integracoes
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto]
  - name: u7-onboarding
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto, u6-integracoes]
  - name: u8-chat
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto, u6-integracoes]
  - name: u9-plano-triagem
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto]
  - name: u10-eventos
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto]
  - name: u11-atividades
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto, u6-integracoes]
  - name: u12-assinatura-consumo
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto]
  - name: u13-conta-whatsapp
    kind: ui
    repos: [runmind-app-flutter]
    depends_on: [u1-esqueleto, u2-login]
  - name: u14-publicacao-lojas
    kind: packaging
    repos: [runmind-app-flutter]
    depends_on: [u2-login, u7-onboarding, u8-chat, u9-plano-triagem, u10-eventos, u11-atividades, u12-assinatura-consumo, u13-conta-whatsapp]
```

## Pontos de integração

| De | Para | Como | Contrato a escrever no Contract Design |
|---|---|---|---|
| Todas as unidades de tela | U1 | Roteador do AppShell, NetworkCore com erros tipados, Session, DesignSystem | Interfaces internas da base |
| U2 | U3 | `POST /api/v1/auth/apple` (HTTP) | Corpo, resposta e erros (R-02) |
| U12 | U4 | `POST /api/v1/subscriptions/verify` (HTTP) e tier | Corpo, resposta, erros e repetição pelo `transactionId` (R-02) |
| U2, U6 | U5 | Universal Links/App Links em `/auth/strava/callback` e `/auth/garmin/callback` | Caminhos e IDs do app nos arquivos de associação |
| U1 | `runmid-api` (Google) | Retorno por `runmind://` | Como aceitar o retorno sem `state` (R-01) |
| U8 | U12 | Navegação pela rota dos planos ("Ver planos") | Nome da rota |
| U13 | U2 | Reautenticação: pedir login novo e retomar a ação | Interface de reautenticação |

## Trabalho em paralelo

- U3, U4 e U5 não dependem de nenhuma unidade do app. Podem ser feitas a qualquer momento.
- Depois da U1, podem andar juntas: U2, U6, U9, U10 e U12.
- Depois da U6 (e da U1): U7, U8 e U11.
- A U13 precisa da U2.
- A U14 vem depois de todas as unidades de tela.

Há várias ordens válidas. O Delivery Planning escolhe a ordem.

## Walking skeleton

A U1 é a primeira unidade da ordem do grafo e é a fatia integrada.

- **Fluxo de ponta a ponta:** o app abre no sabor `staging`, entra com Google pelo navegador do sistema e guarda a sessão no Keychain/Keystore. Depois envia uma mensagem ao `chat-agent` e mostra a resposta.
- **O que ela prova sozinha:** a renovação (10 × 401 → 1 refresh), a tela M1 no 426 e o Sentry.
- **Do que ela não precisa:** de nenhuma outra unidade, porque usa só endpoints que já existem no backend (`/api/v1/auth/google`, `/api/v1/chat/message`, refresh no `cara-cracha`).

Cada unidade seguinte começa pela fatia mínima de ponta a ponta da sua capacidade (`project.md`, `## Mandated`).
