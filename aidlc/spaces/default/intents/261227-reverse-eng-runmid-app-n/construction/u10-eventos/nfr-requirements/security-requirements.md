# Requisitos de segurança — U10 u10-eventos

Fontes: `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec), endpoint, Fluxo 3 e casos de borda; `construction/u10-eventos/functional-design/frontend-components.md` (frontend-components), `RegistrationLauncher` e `EventsApi`; `inception/requirements-analysis/requirements.md` (requirements), NFR2 e NFR8; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `construction/u1-esqueleto/nfr-requirements/security-requirements.md` (NFR2.1–NFR2.3, NFR8.1, que a U10 herda).

A U10 só lê uma lista pública de eventos com a sessão do corredor. O risco está nas URLs que vêm do servidor.

## Modelo de ameaças da U10

| Ativo | Ameaça | Requisito |
|---|---|---|
| `registrationUrl` | Esquema perigoso (`javascript:`, `intent:`, `file:`, `runmind:`) aberto pelo app | NFR2.7 |
| `coverImageUrl` | Imagem por `http` ou de origem não segura | NFR2.8 |
| Textos do evento | Conteúdo interpretado como HTML | NFR2.9 |
| Relatórios de erro | URL de inscrição ou parâmetros dela no Sentry | NFR8.2 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.7 | "Inscreva-se" abre `registrationUrl` só no navegador externo do sistema (`LaunchMode.externalApplication`) e só com `http` ou `https`. Outro esquema, URL ilegível ou falha ao abrir mostra a faixa "Não foi possível abrir a inscrição", sem abrir nada. | Teste de unidade do `RegistrationLauncher` com `https`, `http`, `javascript:`, `intent:`, `file:`, `runmind:` e URL vazia |
| NFR2.8 | A capa só carrega de `https`; outra origem, URL vazia ou erro mostra o placeholder da marca. | Teste de widget do `EventCard` com URL `http` e com URL vazia |
| NFR2.9 | Título, descrição, local, distâncias e `discountLabel` são mostrados como texto puro, sem interpretar HTML ou Markdown, e o app não usa WebView. | Teste de widget com `<b>x</b>` no título mostrado literalmente |
| NFR2.10 | A lista fica só em memória enquanto a tela existe; nada vai para disco. | Revisão do plano de código; teste do `EventsController` (estado descartado no `dispose`) |
| NFR8.2 | Erros da U10 vão ao `ErrorReporter` com a variante do `ApiError` e o status; item com data ilegível é reportado só com o `id`, nunca com `registrationUrl` ou `coverImageUrl`. | Teste que captura os eventos do `ErrorReporter` com um item inválido: nenhum contém a URL de teste |

## Fora da U10

- **NFR3 (dados de Saúde):** não se aplica; eventos não têm dado de saúde.
