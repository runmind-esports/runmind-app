# Especificação de infraestrutura — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), com a revisão `nfr-design/reviews/review-01.md` (R-03 tratado aqui); `construction/u13-conta-whatsapp/nfr-requirements/tech-stack-decisions.md` (NFR1.4); `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec), "Endpoints usados"; `inception/domain-design/components.md` (components), External Dependencies; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 7; `team.md` (Deployment) e `project.md` (Forbidden); o código do `runmid-api` (`internal/user/adapters/handler.go`, `internal/whatsapp/adapters/handler.go`, `internal/whatsappdevice/adapters/handler.go`) e do `runmind-app-flutter` (`pubspec.yaml` com `url_launcher` e `package_info_plus`), conferidos em 27/dez/2026.

A U13 não cria recurso de nuvem e não traz biblioteca nova. Os quatro endpoints já existem; a única mudança de servidor ligada a ela (revogação na Apple dentro do `DELETE /users/me`) é da U3.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Telas W6, W7, W8 e L3 no app Flutter | Unidade `ui` |
| Rede | Saída HTTPS para o `runmid-api` (pelo `ApiClient` da U1); links externos só para `https://wa.me` e para três páginas de `https://runmind.com.br` | security-design (NFR2.20, NFR2.22) |
| Armazenamento | Não grava segredo. Uma marca booleana nova nas preferências: `runmind_wipe_pending`; tema e idioma já são da U1 | performance-design, "Encerrar a conta depois do 200" |
| Ambientes | Os dois sabores da U1; as URLs legais são as mesmas nos dois | constantes no código |
| Configuração | Nenhuma chave nova em `env/*.json` | URLs fixas no código |
| Plataforma | Nenhuma permissão nova; abre o navegador do sistema (SFSafariViewController / Custom Tabs) e o WhatsApp por `url_launcher`; sem `webview_flutter` | NFR1.4, NFR2.22 |
| IaC | Nenhuma | Serviços existentes |
| Tamanho | Não se aplica | — |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run, existente) | conta e WhatsApp | URL por sabor; 30 s (U1) | `DELETE /api/v1/users/me` (`internal/user`), `POST /api/v1/whatsapp/init-token` (`internal/whatsapp`), `GET` e `DELETE /api/v1/whatsapp/device` (`internal/whatsappdevice`); rotas conferidas; não mudam na U13 |
| Revogação na Apple (U3) | `DELETE /users/me` lê `appleAuthorizationCode` e revoga antes de apagar | dono U3; credenciais da Apple só no Google Cloud | hoje o handler ignora o corpo; tem de estar em produção antes do degrau Internal |
| `https://runmind.com.br` (web, U5) | Privacidade, Termos, Exclusão de dados | `/privacidade`, `/termos`, `/exclusao-de-dados` | as três páginas no ar antes do primeiro envio (U14, NFR3.5) |
| `wa.me` (terceiro) | abrir a conversa com o RunMind | `walink` do `init-token`, só `https` + host `wa.me` | — |
| Sentry (projeto da U1) | erros | `AccountFailure` e `WhatsAppFailure` com endpoint, status e `code` | sem corpo, código da Apple, `walink` nem telefone (NFR8.4) |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `DELETE /users/me` com revogação na Apple | U3 | U13 | a U13 só manda o campo no corpo |
| `AppleAuthorizationCodeSource` (contrato 7) | U2 | U13 | só leitura que apaga; sem disco |
| Chave `runmind_rejected_purchases_<sub>` | U12 | U13 | a U13 só chama a limpeza pelo `AccountDataWiper` |
| `AppPreferences` e armazenamento seguro | U1 | U13 | marca `runmind_wipe_pending` entra na lista de chaves da `AppPreferences` |
| Páginas legais | U5 | U13, U14 | mesmas URLs no app e nas lojas |
