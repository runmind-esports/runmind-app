# Componentes de tela — U1 u1-esqueleto

Fontes: `functional-spec.md` (esta etapa); `inception/refined-mockups/mockups.md`, `interaction-spec.md` e `design-system-mapping.md`; `inception/units-generation/unit-of-work.md` (unit-of-work), tabela "Telas e onde são construídas"; `inception/domain-design/components.md` (components); `inception/requirements-analysis/requirements.md` (requirements), NFR6 e NFR10; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; respostas Q1–Q6 de `functional-design-questions.md`. Referência visual: o design "Runmind Android: fluxo de telas" (`project.md`, Mandated).

## Hierarquia

```
App (tema, idioma, faixa STAGING por cima de tudo)
+-- Roteador (guarda de rotas, functional-spec seção 3)
    +-- M1 ForceUpdateScreen
    +-- L1 LoginScreen (sempre claro)
    |   +-- ProviderButton (Google)
    |   +-- L4 overlay "Conectando com Google..."
    |   +-- StatusBanner (erro, sessão encerrada)
    +-- Casca com menu lateral (C9 NavigationDrawer)
        +-- C2 ChatScreen (envio mínimo)
        |   +-- MessageList (texto simples)
        |   +-- MinimalComposer
        +-- ComingSoonScreen (Plano, Treino, Eventos)
        +-- SettingsShell (abas Integrações, Planos, Consumo, Conta)
            +-- ComingSoonScreen (por aba)
```

## Componentes compartilhados (DesignSystem)

| Componente | Estados | Props principais | Acessibilidade |
|---|---|---|---|
| `StatusBanner` | offline, error, sessionEnded, retrying, hidden | `kind`, `onRetry?` | live region; texto visível é o rótulo; não rouba o foco |
| `ConfirmDialog` | aberto, fechado | `title`, `body`, `actionLabel`, `onConfirm` | foco na opção segura |
| `LoadingSkeleton` | — | formato do conteúdo | "Carregando" para o leitor de tela |
| `EmptyState` | — | `message`, `action?` | texto e ação com rótulo |
| `ErrorState` | — | `message`, `onRetry` | botão "Tentar de novo" com rótulo |
| `StagingRibbon` | visível só no sabor staging | — | ignorado pelo leitor de tela |

- `sessionEnded` é uma variação do `StatusBanner` sem botão, com "Sua sessão terminou. Entre de novo." [Q4].
- `ConfirmDialog` é criado na U1 e usado a partir da U2 (Sair) e da U13.

## Telas

### M1 ForceUpdateScreen

- **Conteúdo:** logo, "Atualize o RunMind para continuar", "Esta versão não é mais suportada." e [ Abrir a loja ].
- **Estado:** nenhum além do toque. Sem voltar, sem menu.
- **Ação:** abre a página do app na App Store ou no Google Play; se não abrir, nada muda.
- **A11y:** título como cabeçalho; o foco começa no botão.

### L1 LoginScreen

- **Conteúdo na U1:** só `ProviderButton(google)` com o logo e "Entrar com Google" [Q1].
- **Estados:** `pronto`, `abrindo` (L4 por cima: spinner, "Conectando com Google…" e [ Cancelar ]), `erro` (`StatusBanner` error na própria L1), `sessionEnded` (faixa ao chegar depois de uma sessão expirada).
- **Regras:** um toque durante `abrindo` não faz nada; a L1 é sempre clara.
- **Pronto para a U2:** a lista de botões vem de uma tabela por plataforma, para a U2 só acrescentar Strava, Garmin e Apple.

### C9 menu lateral

- **Itens:** Chat, Plano de treino, Treino, Eventos e Configurações (AC4.1.1).
- **Comportamento:** o item atual fica marcado com cor e com o ícone/peso do texto (não só cor); voltar de qualquer área retorna ao chat; slide de 300 ms (interaction-spec).

### C2 ChatScreen (mínimo)

- **Conteúdo:** lista de mensagens da conversa desta abertura e o campo de envio.
- **Mensagem do corredor:** bolha `bubble.user`. **Do coach:** sem fundo, texto simples.
- **Estados do envio:** `vazio`, `enviando` (campo bloqueado, três pontos, "O coach está escrevendo"), `respondido`, `falhou` ("Não enviada" e [ Tentar de novo ] junto da mensagem).
- **Validação:** botão de enviar desativado com texto vazio ou só espaços.
- **Lista:** começa vazia a cada abertura [Q3]; sem paginação na U1.

### ComingSoonScreen

- **Conteúdo:** título da área, "Em breve" e [ Voltar para o chat ] [Q2].
- **Uso:** toda rota de `AppRoutes` que a unidade dona ainda não registrou.

### SettingsShell

- **Abas:** Integrações, Planos, Consumo e Conta, como `TabBar` rolável com rótulo em texto (design-system-mapping).
- **Conteúdo na U1:** cada aba mostra `ComingSoonScreen` até a unidade dona registrar o seu conteúdo.

## Integrações com a API

| Tela | Chamada | Erro |
|---|---|---|
| L1 | `GET /api/v1/auth/google` (runmid-api) | `StatusBanner` error na L1 |
| Arranque | `POST /api/auth/refresh` (cara-cracha), só com token vencido | L1 com `sessionEnded` |
| C2 | `POST /api/v1/chat/message` (chat-agent), 120 s | "Não enviada" com [ Tentar de novo ] |
| qualquer | 426 em qualquer resposta | M1 |

## Tema, idioma e acessibilidade

- **Tema:** claro e escuro com os tokens de `design-system-mapping.md`; segue o sistema por padrão e acompanha a mudança na hora (AC1.2.2).
- **Idioma:** todo texto de interface vem de ARB, PT-BR modelo e EN fallback; com o app em EN, nenhum texto de interface aparece em português (AC1.2.3).
- **Acessibilidade (AC1.2.4, NFR10):**
  - todo botão tem rótulo para o leitor de tela;
  - com a fonte do sistema em 200%, nenhuma ação fica cortada;
  - estado nunca é indicado só por cor;
  - contraste de 4.5:1 no texto;
  - alvo de toque de 48dp.
