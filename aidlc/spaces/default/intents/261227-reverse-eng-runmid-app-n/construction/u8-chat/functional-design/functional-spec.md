# Especificação funcional — U8 u8-chat

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U8) e `unit-of-work-story-map.md`: a U8 entrega o resto da **US4.1** (`inception/user-stories/stories.md`), AC4.1.2 e AC4.1.4 a AC4.1.8, e parte da AC4.1.3. A U1 entregou a AC4.1.1 e o envio mínimo da AC4.1.3;
- `inception/requirements-analysis/requirements.md`: FR4.1 a FR4.8 e NFR9, para as listas de 500 itens;
- `inception/contract-design/contract-summary.md`:
  - contrato 6: `ApiClient` com 120 s no envio, rotas `chat` e `chatConversation`;
  - contrato 8: `IntegrationStatus` da U6;
  - contrato 9: rota `plans`;
- `inception/refined-mockups/mockups.md`: C1 a C13 e W13; bolhas do corredor com `bubble.user` e coach sem fundo;
- o código atual:
  - a web, em `src/features/chat`: serviços com os endpoints abaixo e `utils/imageValidation.ts`;
  - o chat da U1, em `runmind-app-flutter/lib/features/chat/`;
  - os tipos de bloco que o app Flutter antigo já desenhava (mesmos nomes do backend).

A U8 é uma unidade de tela (`ui`). Os endpoints do `chat-agent` não mudam.

## Endpoints usados (os mesmos da web)

| Ação | Endpoint |
|---|---|
| Listar conversas (paginado) | `GET /api/v1/chat/conversations/list?page=<n>&limit=30` |
| Abrir conversa | `GET /api/v1/chat/conversations/{id}` |
| Enviar mensagem | `POST /api/v1/chat/message` (nova) ou `POST /api/v1/chat/conversations/{id}/message`, com 120 s |
| Enviar com imagens | `POST /api/v1/chat/message/attachments` (multipart), com 120 s |
| Renomear | `PUT /api/v1/chat/conversations/{id}/title` |
| Excluir | `DELETE /api/v1/chat/conversations/{id}` |
| Mover para projeto | `POST /api/v1/chat/conversations/{id}/move` |
| Projetos | `GET` e `POST /api/v1/chat/projects`; `PUT` e `DELETE /api/v1/chat/projects/{id}` |
| Saldo (limite) | `GET /api/v1/mana/status` (U12) |

O formato de cada corpo é o que a web usa hoje. O plano de código confere cada um no `chat-agent` antes de modelar, como a U1 fez com o envio.

## Fluxo 1 — Lista de conversas (C9, AC4.1.2)

1. O menu lateral da U1 mostra "Nova conversa", os projetos (com ícone) e a lista de conversas, da mais recente para a mais antiga.
2. **Paginação.** 30 por página; a próxima é pedida a 5 itens do fim. Rola sem travar com 500 itens, porque a lista só desenha o que está na tela.
3. **Tocar numa conversa** abre a rota `chatConversation`. **"Nova conversa"** abre o chat vazio (C1).
4. **Pressionar e segurar** abre as ações Renomear, Mover para projeto e Excluir. Excluir tem confirmação.
5. **Falha numa página:** os itens carregados ficam, com uma linha de erro e [ Tentar de novo ].

## Fluxo 2 — Conversa e envio (C2/C5, AC4.1.3)

1. **Abrir.** A conversa abre com as mensagens do `GET /conversations/{id}`.
2. **Enviar.** Usa o envio da U1: texto vazio não vai, duplo toque não reenvia, e o carregamento fica visível até a resposta completa, sem streaming.
3. **120 s ou falha:** a mensagem do corredor fica na tela com "Não enviada" e [ Tentar de novo ], que reenvia o mesmo texto na mesma conversa.
4. **Título.** A primeira resposta de uma conversa nova traz o `conversationId` e, quando há, o `title`, que entra na lista.

## Fluxo 3 — Blocos da resposta (AC4.1.4)

1. **Widgets nativos.** A resposta do coach vem em blocos, e cada tipo conhecido vira um widget nativo: `paragraph`, `heading`, `list`, `quote`, `code`, `table`, `image`, `video`, `video_card`, `embed`, `card`, `item_card`, `hero_card`, `grid`, `chart`, `achievement`, `skill_list`, `week_summary` e `workout_card`.
2. **Tipo desconhecido** ou bloco com campos que não fecham: cai no renderizador restrito. Ele mostra só o texto puro que o bloco tiver, ou "Conteúdo indisponível nesta versão". Nunca interpreta HTML ou Markdown cru como código, e nunca abre um WebView.
3. **Links** dos blocos abrem no navegador externo, só com `http` ou `https`. Imagens e vídeos só carregam de `https`.

## Fluxo 4 — Limite (C8, AC4.1.5)

1. **Quando aparece:** o envio responde 429, ou a resposta indica saldo esgotado.
2. **O que muda:** a mensagem do corredor fica como "Não enviada", e aparece o cartão C8 "Você usou seus RunPoints de hoje", com [ Fazer upgrade ].
3. **[ Fazer upgrade ]** navega pela rota `plans`, pelo nome (contrato 9), sem importar a U12.

## Fluxo 5 — Projetos (C10 a C12, AC4.1.6)

1. **Criar um projeto:** nome, até 60 caracteres, e um ícone entre os da web.
2. **Mover uma conversa para um projeto:** a conversa passa a aparecer agrupada nele no menu, como na web.
3. **Renomear ou excluir um projeto:** excluir pede confirmação, e as conversas voltam à lista geral, como a web faz.

## Fluxo 6 — Anexos (AC4.1.7)

1. **Escolha.** O corredor escolhe até 5 imagens da galeria ou da câmera.
2. **Validação antes de enviar** (`imageValidation.ts` da web):
   - tipo `image/jpeg`, `image/png`, `image/gif` ou `image/webp`;
   - até 20 MB cada e 32 MB no total.
3. **Inválida:** o motivo aparece ("Formato não aceito", "Imagem maior que 20 MB", "Limite de 5 imagens") e nada é enviado.
4. **Válidas:** o envio vai por `/message/attachments`, e as miniaturas aparecem na bolha do corredor.

## Fluxo 7 — Alerta de integração (W13, AC4.1.8)

1. **Quando aparece:** se o `IntegrationStatus` (U6) diz `anyConnected() == false`, o chat mostra o alerta W13 "Conecte seu Strava ou Garmin para o coach ver seus treinos", com [ Conectar ] e [ Agora não ].
2. **[ Conectar ]** abre a aba Integrações.
3. **[ Agora não ]** grava a dispensa nas `Preferences` da U1, por conta, e o alerta não volta.
4. **Quando some:** se uma integração for conectada.

## Máquina de estados da mensagem do corredor

```mermaid
stateDiagram-v2
  [*] --> Enviando: enviar
  Enviando --> Respondida: 200
  Enviando --> NaoEnviada: 120 s, rede ou 5xx
  Enviando --> Limite: 429 ou saldo esgotado
  NaoEnviada --> Enviando: Tentar de novo
  Limite --> [*]: Fazer upgrade (rota plans)
```
<!-- Text fallback: a mensagem é enviada; 200 vira respondida; 120 s, rede ou 5xx a deixam como não enviada com Tentar de novo; 429 ou saldo esgotado mostra o cartão de limite com Fazer upgrade. -->

## Casos de borda

| Caso | Comportamento |
|---|---|
| Conversa excluída aberta em outra tela | volta ao chat vazio |
| Bloco grande (tabela com 200 linhas) | rolagem dentro do bloco, sem travar a conversa |
| Imagem com tipo correto e conteúdo corrompido | a resposta de erro do servidor vira "Não enviada" |
| Alerta dispensado e outra conta | a dispensa vale só para a conta que dispensou |
| Fonte em 200% | as bolhas crescem; as tabelas rolam na horizontal |

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC4.1.1 | U1 (casca e menu) |
| AC4.1.2 | Fluxo 1 |
| AC4.1.3 | Fluxo 2 (o envio mínimo é da U1) |
| AC4.1.4 | Fluxo 3 |
| AC4.1.5 | Fluxo 4 |
| AC4.1.6 | Fluxo 5 |
| AC4.1.7 | Fluxo 6 |
| AC4.1.8 | Fluxo 7 |
