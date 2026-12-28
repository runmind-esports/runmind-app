# Componentes de tela — U8 u8-chat

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: C1 a C13 e W13;
- contratos 6, 8 e 9 de `inception/contract-design/contract-summary.md`.

## Hierarquia

```
ChatScreen (C1/C2/C5, da U1, ampliada)     (rotas chat e chatConversation)
  IntegrationAlert (W13)
  MessageList
    UserBubble (+ miniaturas, "Não enviada" + [ Tentar de novo ])
    CoachMessage -> BlockRenderer -> <Bloco>Widget | RestrictedFallback
    LimitCard (C8) + [ Fazer upgrade ]
  Composer (texto + anexar imagem + enviar)
ConversationDrawer (C9, da U1, ampliado)
  NewConversationButton
  ProjectGroup x n (C10-C12)
  ConversationList (lazy, 30 por página)
  ConversationActionsSheet (renomear, mover, excluir)
```

## Componentes

| Componente | Entradas | O que faz |
|---|---|---|
| `ConversationsRepository` | `ChatApi` | lista paginada; renomear, excluir e mover; projetos (CRUD); cache por sessão |
| `ChatController` (da U1, ampliado) | `ChatApi`, `AttachmentValidator` | conversa aberta; envio com 120 s; "Não enviada" e Tentar de novo; 429 → limite |
| `BlockRenderer` | bloco | mapa de tipo para widget; desconhecido ou inválido → `RestrictedFallback`; links só `http(s)` no navegador externo |
| `AttachmentValidator` | arquivos | tipos, 20 MB cada, 32 MB no total, 5 arquivos (igual à web) |
| `IntegrationAlertController` | `IntegrationStatus` (U6), `Preferences` (U1) | mostra quando nada está conectado; dispensa por conta |
| `ChatApi` (da U1, ampliado) | `ApiClient` | endpoints da tabela da spec |

## Chaves de teste (`Key`)

`chat_list`, `chat_new`, `chat_item_<id>`, `chat_actions_<id>`, `chat_retry_<msgId>`, `chat_attach`, `chat_send`, `limit_upgrade`, `integration_alert_connect`, `integration_alert_dismiss`, `project_<id>`.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - `BlockRenderer`: cada tipo conhecido; desconhecido → fallback; nunca HTML cru;
  - `AttachmentValidator`: tipo, 20 MB, 32 MB e 5 arquivos;
  - `ChatController`: 429 → limite; 120 s → Não enviada; Tentar de novo na mesma conversa;
  - `ConversationsRepository`: paginação, mover e excluir projeto;
  - `IntegrationAlertController`: dispensa por conta.
- **Telas, com teste depois:**
  - lista com 500 itens;
  - bloco desconhecido;
  - C8 com Fazer upgrade;
  - W13 dispensado não volta;
  - anexo inválido com o motivo.
