# Especificação funcional — U10 u10-eventos

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U10) e `unit-of-work-story-map.md`: a U10 entrega a **US5.1** (`inception/user-stories/stories.md`), critérios AC5.1.1 a AC5.1.3;
- `inception/requirements-analysis/requirements.md`: FR5.1 a FR5.3;
- `inception/contract-design/contract-summary.md`: contrato 6 (rota `events`, `ApiClient`, `ApiError`) e a regra de que o formato dos endpoints existentes é conferido aqui;
- `inception/refined-mockups/mockups.md`: E1 a E4 do design "Runmind Android: fluxo de telas", sem mudança de layout;
- o código atual: `runmid-api/internal/event` e a tela da web `src/features/events/components/EventsScreen.tsx`.

A U10 é uma unidade de tela (`ui`). Não cria entidade nem regra de negócio no servidor. O endpoint já existe e não muda (C-T1).

## Endpoint usado (conferido no código em 27/dez/2026)

`GET /api/v1/events`, no `runmid-api`, com a sessão do corredor. Responde `200 {events: EventResponse[]}`. A lista vem pronta do servidor: só eventos ativos e futuros (`active = TRUE AND event_date >= NOW()`), do mais próximo para o mais distante. O app não filtra nem reordena.

| Campo | Tipo | Uso no card |
|---|---|---|
| `id` | texto | chave do item |
| `title` | texto | título |
| `description` | texto | descrição, até 3 linhas |
| `coverImageUrl` | texto (URL) | capa |
| `eventDate` | data e hora ISO-8601 | data, no fuso e no idioma do aparelho |
| `location` | texto | cidade/UF, como vem |
| `distances` | lista de textos | chips de distância |
| `registrationUrl` | texto (URL) | destino do "Inscreva-se" |
| `discountEnabled` | booleano | mostra o selo de desconto quando `true` |
| `discountLabel` | texto, opcional | texto do selo; sem ele, o selo diz "Desconto RunMind" |

Campos desconhecidos são ignorados (contrato 6). Os campos `active`, `createdBy` e `createdAt` não aparecem na tela.

## Fluxo 1 — Abrir Eventos

1. O corredor abre a rota `events` pelo menu C9 (o nome da rota é da U1).
2. A tela fica em **Carregando**, mostra o skeleton e chama `GET /api/v1/events` pelo `ApiClient` da U1, com o limite de 30 s.
3. Conforme a resposta:
   - 200 com itens: **Lista**, com um card por evento, na ordem recebida (AC5.1.1);
   - 200 com `events` vazio: **Vazio**, com "Nenhum evento no momento. Volte em breve!" (AC5.1.2);
   - qualquer `ApiError` (sem conexão, tempo esgotado, 5xx, resposta ilegível): **Erro**, com a mensagem do `ErrorState` e o botão "Tentar novamente" (AC5.1.2);
   - `ApiError.unauthorized` (sessão encerrada) e `upgradeRequired` são tratados pela U1 (L1 com a faixa, ou M1). A tela não mostra nada próprio.

## Fluxo 2 — Atualizar

- **Puxar para atualizar** em Lista ou Vazio: chama o endpoint de novo, mostrando o indicador de atualização sobre a lista atual (AC5.1.2).
  - Sucesso: troca a lista.
  - Falha: mantém a lista anterior e mostra a faixa `StatusBanner` de erro com "Tentar novamente".
- **Tentar novamente** em Erro: volta a **Carregando** e repete o Fluxo 1.
- Um segundo puxão ou toque durante uma busca em andamento não dispara outra chamada.

## Fluxo 3 — Inscrever-se

1. O corredor toca em "Inscreva-se" num card.
2. O app abre `registrationUrl` no **navegador externo** do sistema, fora do app (AC5.1.3).
3. Quando a URL não é `http`/`https` ou o sistema não consegue abrir, aparece uma faixa de erro "Não foi possível abrir a inscrição", e a tela continua como estava.

## Máquina de estados da tela

```mermaid
stateDiagram-v2
  [*] --> Carregando: abrir Eventos
  Carregando --> Lista: 200 com itens
  Carregando --> Vazio: 200 sem itens
  Carregando --> Erro: ApiError
  Erro --> Carregando: Tentar novamente
  Lista --> Atualizando: puxar
  Vazio --> Atualizando: puxar
  Atualizando --> Lista: 200 com itens
  Atualizando --> Vazio: 200 sem itens
  Atualizando --> Lista: falha, mantendo a lista e mostrando a faixa
```
<!-- Text fallback: a tela começa carregando; vai para lista, vazio ou erro; do erro volta a carregar com Tentar novamente; da lista ou do vazio o corredor puxa para atualizar; na falha da atualização a lista anterior fica e aparece uma faixa de erro. -->

Num **Atualizando** que falha a partir de **Vazio**, a tela volta a **Vazio**, com a faixa de erro.

## Casos de borda

| Caso | Comportamento |
|---|---|
| Capa que não carrega ou sem URL | placeholder com a cor da marca; o card continua igual |
| `distances` vazia | os chips somem; o resto do card fica |
| `discountEnabled = false` | sem selo, mesmo que `discountLabel` venha preenchido |
| Descrição longa | corta em 3 linhas, com reticências |
| `location` vazio | a linha de local some |
| `eventDate` ilegível | o item é ignorado e o resto da lista aparece; o erro vai para o `ErrorReporter` sem a URL |
| Corredor sai da tela durante a busca | a chamada é cancelada e nada é mostrado |
| App em inglês | textos da tela vêm do ARB EN; título, descrição e local vêm do servidor como estão |
| Fonte em 200% | o card cresce na altura e o "Inscreva-se" continua visível (NFR10) |

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC5.1.1 | Fluxo 1 (Lista); `frontend-components.md`, `EventCard` |
| AC5.1.2 | Fluxos 1 e 2 (Carregando, Vazio, Erro, Atualizando) |
| AC5.1.3 | Fluxo 3 |
