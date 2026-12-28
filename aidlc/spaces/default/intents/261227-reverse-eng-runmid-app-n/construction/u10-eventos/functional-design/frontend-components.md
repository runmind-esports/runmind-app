# Componentes de tela — U10 u10-eventos

Fontes: `functional-spec.md` desta etapa; `inception/refined-mockups/mockups.md` (E1 a E4, sem mudança de layout); `inception/refined-mockups/design-system-mapping.md`; contrato 6 de `inception/contract-design/contract-summary.md` (componentes do DesignSystem e rotas da U1).

## Hierarquia

```
EventsScreen                      (rota events, registrada pela U10 no roteador da U1)
  AppShell (menu C9, da U1)
    RefreshIndicator              (puxar para atualizar)
      EventsBody (por estado)
        Carregando -> LoadingSkeleton x3 em forma de card   (DesignSystem, U1)
        Vazio      -> EmptyState "Nenhum evento no momento. Volte em breve!"
        Erro       -> ErrorState + [ Tentar novamente ]
        Lista      -> ListView de EventCard
    StatusBanner                  (erro de atualização ou de abertura do link)
```

## Componentes

| Componente | Entradas | Estado | O que faz |
|---|---|---|---|
| `EventsScreen` | — | lê `EventsController` | escolhe o corpo pelo estado e mostra o `StatusBanner` |
| `EventsController` | `EventsApi` | `EventsState` (abaixo) | carrega, atualiza, ignora toque repetido em busca, cancela ao sair |
| `EventsApi` | `ApiClient` (U1) | — | `list()` → `GET /api/v1/events`, converte em `Event` e ignora item com data ilegível |
| `EventCard` | `Event` | — | capa, título, data, local, descrição (3 linhas), chips de distância, selo de desconto, botão "Inscreva-se" |
| `DiscountBadge` | `discountLabel?` | — | selo; sem rótulo, "Desconto RunMind" |
| `RegistrationLauncher` | URL | — | abre no navegador externo; devolve falha para a faixa de erro |

`EventsState`: `loading`, `loaded(events)`, `empty`, `failed(ApiError)`, mais o indicador `refreshing` e a faixa `bannerError`, que convivem com `loaded`/`empty`.

`Event` (modelo de tela, só leitura): `id`, `title`, `description`, `coverImageUrl?`, `eventDate`, `location?`, `distances`, `registrationUrl`, `discountEnabled`, `discountLabel?`.

## Interações

- Toque em "Inscreva-se": chama `RegistrationLauncher` com `registrationUrl`, em modo navegador externo (FR5.3).
- Puxar e "Tentar novamente": chamam o `EventsController`; um segundo pedido com outro em andamento é ignorado.
- Toque no card fora do botão não faz nada; não há detalhe do evento na v1.

## Chaves de teste (`Key`)

`events_list`, `events_empty`, `events_error`, `events_retry`, `event_card_<id>`, `event_register_<id>`.

## Acessibilidade e idioma

- O card lê como um bloco: título, data, local e desconto. O botão "Inscreva-se" tem alvo de 48 dp e rótulo "Inscreva-se em <título>".
- A data sai no formato do idioma do aparelho, por exemplo "sáb., 14 de mar." em PT-BR. Os textos da tela estão no ARB PT/EN.
- Com fonte em 200%, o card cresce na altura sem cortar o botão.

## Testes de widget previstos (Testing Posture do time: telas testadas depois)

- carregando mostra skeleton;
- lista com dois eventos, um com desconto e outro sem;
- vazio com o texto exato;
- erro com "Tentar novamente" refaz a busca;
- puxar com falha mantém a lista e mostra a faixa;
- "Inscreva-se" chama o navegador externo com a URL do evento.
