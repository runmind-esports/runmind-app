# Requisitos de segurança — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec), "Endpoints usados", fluxos 2 e 3 e casos de borda; `construction/u13-conta-whatsapp/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR2, NFR8, FR2.10, FR10.3, FR10.4, FR11 e C-R2; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 7; `construction/u1-esqueleto/nfr-requirements/security-requirements.md`, que a U13 herda (NFR2.1 a NFR2.6 e NFR8.1 da U1).

A U13 tem as duas ações sensíveis do app: excluir a conta e desvincular o WhatsApp. O servidor exige login recente nas duas (`REAUTH_REQUIRED` fora da janela de 5 minutos).

## Modelo de ameaças da U13

| Ativo | Ameaça | Requisito |
|---|---|---|
| Conta do corredor | Exclusão por toque acidental ou por quem pega o aparelho destravado | NFR2.17 |
| `authorizationCode` da Apple | Vazamento ou reuso fora da exclusão | NFR2.18 |
| Dados locais depois da exclusão | Tokens ou dados da conta ficam no aparelho | NFR2.19 |
| Token de início do WhatsApp (`walink`) | Vazamento por log; abrir link de outro host | NFR2.20 |
| Número do WhatsApp | Exposição do número completo | NFR2.21 |
| Páginas legais | Abrir conteúdo de fora de `runmind.com.br` no navegador do app | NFR2.22 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.17 | O `DELETE /api/v1/users/me` só sai depois do toque em [ Excluir minha conta ] na W7, que lista o que será apagado. O app não pula a reautenticação: em `REAUTH_REQUIRED` ele chama o `Reauthenticator` da U2, e o login novo com outra conta devolve `false` e não exclui nada. O mesmo vale para `DELETE /api/v1/whatsapp/device` depois do `ConfirmDialog`. | Testes de unidade do `DeleteAccountController` e do `WhatsAppController`: nenhum `DELETE` sem confirmação; `false` do `Reauthenticator` → nenhum `DELETE` novo |
| NFR2.18 | O `appleAuthorizationCode` fica só em memória, vale 5 minutos e é usado uma vez: só no corpo do `DELETE /users/me`, por HTTPS, e descartado depois do envio. Nunca vai para disco, log, Sentry, URL ou query. | Teste de unidade: código de 6 min não é enviado; depois do envio, ler de novo devolve nada; captura de log e Sentry num fluxo com falha sem o código de teste |
| NFR2.19 | Depois de 200 na exclusão, o app apaga os três valores da sessão no armazenamento seguro e todo dado local ligado à conta (por exemplo, a lista de compras recusadas da U12), e limpa o que estiver em memória. Tema e idioma ficam, porque não identificam o corredor. | Teste de unidade com dublês do armazenamento seguro e das preferências: só tema e idioma sobram |
| NFR2.20 | O `walink` de `init-token` só é aberto se for `https://wa.me/...`; outro esquema ou host mostra o erro com [ Tentar de novo ]. Abre fora do app (`externalApplication`). O link e o token `runmid-init-...` nunca vão para log nem Sentry. | Teste de unidade com `walink` de `http://`, de outro host e válido; teste do filtro de eventos |
| NFR2.21 | O número do aparelho vinculado nunca aparece completo: o app mostra só os 4 últimos dígitos, mesmo que o servidor mande o número inteiro [assumption: o formato da resposta de `GET /whatsapp/device` é conferido no plano de código]. O número não vai para log nem Sentry. | Teste de widget com número completo na resposta: a tela mostra só os 4 últimos dígitos |
| NFR2.22 | Privacidade, Termos e Exclusão de dados abrem só as três URLs fixas de `https://runmind.com.br` no navegador do app (`inAppBrowserView`: SFSafariViewController no iOS, Custom Tabs no Android), sem WebView própria e sem ponte de JavaScript. | Teste de unidade do `InAppBrowser` com as três URLs e o modo de abertura |
| NFR8.4 | Erros da U13 vão ao Sentry com o endpoint sem query, o status HTTP e o `code`, sem corpo de pedido ou resposta. | Teste do filtro de eventos com um erro do `DELETE /users/me` que levava `appleAuthorizationCode` no corpo |

## Exigências das lojas (C-R2)

- A exclusão de conta existe dentro do app e termina na L3.
- A W7 avisa que a assinatura da App Store ou do Google Play não é cancelada sozinha.

## Fora da U13

- **NFR3 (dados de Saúde):** não se aplica. Saúde saiu da v1 (ADR-007).
- **Janela de 5 minutos e revogação na Apple:** são do servidor. A revogação entra no plano de código da U3, e a U13 só envia o campo.
