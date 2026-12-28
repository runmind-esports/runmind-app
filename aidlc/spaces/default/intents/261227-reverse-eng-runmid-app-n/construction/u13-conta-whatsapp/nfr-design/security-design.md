# Desenho de segurança — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md` (R-01, R-02 e R-03 resolvidos aqui); `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec), "Endpoints usados", fluxos 2 e 3; `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 7 e "Regras de dono e de mudança"; o código do `runmid-api`, conferido em 27/dez/2026: `internal/user/adapters/handler.go` (`DeleteAccount`) e `internal/whatsappdevice/adapters/dto.go`, `handler.go` e `usecases/get_device.go`; o código do `runmind-app-flutter`: `lib/core/session/session.dart` e `lib/core/observability/error_reporter.dart`.

## Confirmação e reautenticação (NFR2.17)

| Ação | Antes de sair o `DELETE` | Em `REAUTH_REQUIRED` |
|---|---|---|
| Excluir conta | toque em [ Excluir minha conta ] na W7, que lista o que será apagado e avisa da assinatura na loja | `Reauthenticator.reauthenticate()` da U2; `true` repete uma vez; `false` (cancelou ou entrou com outra conta) não manda nada |
| Desvincular WhatsApp | toque em [ Desvincular ] e confirmação no `ConfirmDialog` | igual |

O app nunca pula a janela de 5 minutos: ela é do servidor, e o app só reage ao `REAUTH_REQUIRED`.

## Código de autorização da Apple (NFR2.18; R-01)

**Dependência explícita da U2.** O contrato 7 hoje só tem `reauthenticate() -> Future<bool>`. Este desenho acrescenta ao contrato 7 uma segunda interface, dona U2:

```
AppleAuthorizationCodeSource          # contrato 7, acréscimo; dono: U2
  takeRecentAppleAuthorizationCode() -> String?
    # devolve o code do último login com a Apple se tiver < 5 min, e apaga
```

- A U2 guarda o `authorizationCode` do `sign_in_with_apple` num campo em memória, com a hora, a cada login com a Apple (o inicial e o da reautenticação). Não grava em disco.
- A leitura apaga: o código é usado uma vez só. Com mais de 5 min, devolve `null` e apaga.
- **Como a U2 e o contract-summary enxergam isso:** a interface fica em `lib/core` com as outras do contrato 7 (regra das interfaces internas: muda no mesmo commit, com os testes das duas unidades). É item obrigatório do plano de código da U2 e precisa entrar como nota no contrato 7 do `contract-summary.md`. Se a U13 for construída antes, ela registra uma implementação que sempre devolve `null`, e a exclusão segue sem o campo.
- **Uso:** só no corpo JSON do `DELETE /users/me`, como `appleAuthorizationCode`, por HTTPS. Nunca na URL, na query, em log ou no Sentry. O erro da exclusão vira um `AccountFailure` com endpoint, status e `code`; o corpo nunca vai junto.

**Dependência explícita da U3 e o que o app faz enquanto o servidor ignora o campo.** Hoje o `DeleteAccount` do `runmid-api` não lê o corpo: confere o `loginAt` e apaga. Um corpo com campo a mais é ignorado sem erro.

| Situação do servidor | O que o app faz | Efeito |
|---|---|---|
| Ainda sem a mudança da U3 | manda o campo do mesmo jeito; 200 → L3 | a conta é apagada; a revogação na Apple não acontece |
| Com a mudança da U3 | igual | o servidor revoga na Apple antes de apagar |

O app não muda de comportamento entre os dois casos, e não há campo na resposta que diga se houve revogação. Como a App Store pede a revogação na exclusão de contas com Sign in with Apple, a U3 precisa estar no ar antes do primeiro envio às lojas; com o backend congelado na janela de rollout, essa é uma condição de entrada do degrau Internal, conferida no checklist da U14.

## Limpeza local depois da exclusão (NFR2.19)

| Dado | Onde | Quem apaga |
|---|---|---|
| `runmind_access_token`, `runmind_refresh_token`, `runmind_username`, fluxo pendente | armazenamento seguro | `Session.end(deleted)` (U1) |
| Lista de compras recusadas (`runmind_rejected_purchases_<sub>`, U12) | armazenamento seguro | `AccountDataWiper` |
| Dados em memória (tier, atividades, conversas, perfil) | providers | descartados quando a `Session` publica `ended` |
| Tema e idioma | `shared_preferences` | ficam |

- **`AccountDataWiper`:** cada unidade com dado local ligado à conta registra uma limpeza por `sub`; a U13 chama todas depois do 200. Hoje só a U12 registra.
- **Falha no meio:** a sequência de `performance-design.md` garante que `ended(deleted)` sai e que a L3 aparece; o que não foi apagado é apagado na próxima abertura pela marca `runmind_wipe_pending`.

## WhatsApp (NFR2.20, NFR2.21)

- **`walink`:** `Uri.tryParse`; só segue se o esquema for `https` e o host for `wa.me`. Qualquer outro caso mostra o erro com [ Tentar de novo ]. Abre com `LaunchMode.externalApplication`. O link e o token `runmid-init-...` não passam pelo logger nem pelo Sentry; o `scrub` da U1 não basta, porque o token pode ser curto.
- **DTO conferido (R-02):** `GET /whatsapp/device` responde `{user_id, phone, tenant_slug, linked_at, unlinked_at?, init_token_consumed?}`, com o número completo em `phone`; sem aparelho, responde 404 `DEVICE_NOT_FOUND`.
- **Máscara no parse:** o `WhatsAppApi` lê só `phone` e `linked_at` e converte na hora para `WhatsAppDevice{last4, linkedAt}`, guardando só os 4 últimos dígitos. O número completo não chega ao estado, à tela, ao log nem ao Sentry. A tela mostra "final 1234". `user_id` e `tenant_slug` não são lidos.

## Páginas legais (NFR2.22)

- Três constantes: `https://runmind.com.br/privacidade`, `/termos` e `/exclusao-de-dados`.
- Abertas com `LaunchMode.inAppBrowserView` (SFSafariViewController no iOS, Custom Tabs no Android). Sem `webview_flutter` no `pubspec.yaml` e sem ponte de JavaScript.

## Sentry (NFR8.4, NFR8.1)

- Erros da U13 vão como `AccountFailure` ou `WhatsAppFailure`, com endpoint sem query, status HTTP e `code`.
- Nunca: corpo de pedido ou resposta, `appleAuthorizationCode`, `walink`, token `runmid-init-...`, número de telefone.
- **Teste do filtro:** um erro do `DELETE /users/me` cujo pedido levava `appleAuthorizationCode` e um de `GET /whatsapp/device` com número completo; o evento entregue ao transporte falso não contém nenhum dos dois.

## Herança da U1 (NFR2.1, NFR2.6)

| Requisito | Na U13 |
|---|---|
| NFR2.1 | a U13 não grava segredo; o código da Apple fica em memória na U2 |
| NFR2.6 | `Session.end(deleted)` passa a publicar num `finally`, com a marca `runmind_wipe_pending` para o que não foi apagado; a regra "nenhuma tela vê token gravado" vale também na próxima abertura |

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Exclusão por toque acidental | W7 com lista e botão próprio; reautenticação do servidor | NFR2.17 |
| Reuso do código da Apple | leitura que apaga, 5 min, só no corpo | NFR2.18 |
| Sessão viva depois da exclusão | `end` com `finally` e marca de limpeza pendente | NFR2.19 |
| `walink` de outro host | só `https://wa.me` | NFR2.20 |
| Número completo exposto | máscara no parse; só os 4 últimos dígitos no estado | NFR2.21 |
| Página legal falsa ou WebView com ponte | três URLs fixas no navegador do sistema | NFR2.22 |
| Dado sensível no Sentry | falhas tipadas sem corpo | NFR8.4 |
