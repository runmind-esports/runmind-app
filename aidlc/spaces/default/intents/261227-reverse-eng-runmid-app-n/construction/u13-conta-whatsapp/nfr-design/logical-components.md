# Componentes lógicos — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 7; `security-design.md` e `performance-design.md` desta etapa.

A U13 é uma unidade `ui` e não traz biblioteca nova. Os endpoints de conta e de WhatsApp já existem; a revogação na Apple é da U3.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `AccountController` | tema, idioma e rodapé sem rede | `AppPreferences` (U1), provider do `PackageInfo` | gravação falha: o valor muda na tela e volta ao anterior na próxima abertura | W6 |
| `DeleteAccountController` | uma operação por vez; reautentica e repete uma vez; manda o código da Apple só quando recente | `AccountApi`, `Reauthenticator` e `AppleAuthorizationCodeSource` (U2), `AccountDataWiper`, `Session` | W7 com [ Tentar de novo ] | a conta |
| `AccountDataWiper` | limpeza local por `sub`, cada uma no seu `try` | limpezas registradas (hoje a da U12) | segue; o resto sai na próxima abertura | dados locais da conta |
| Ajuste em `Session.end` (U1) | publica `ended` num `finally`; grava `runmind_wipe_pending` se o `clear()` falhar; `restore()` apaga antes de ler | `SecureStore`, `Preferences` | — (garante a saída) | todo o app |
| `WhatsAppController` | CTA, aparelho, desvincular com uma reautenticação | `WhatsAppApi`, `Reauthenticator` | erro + [ Tentar de novo ] | cartão W8 |
| `WhatsAppApi` | `initToken`, `device` (máscara no parse; 404 = sem aparelho), `unlinkDevice` | `ApiClient` (U1) | `ApiError` tipado | a chamada |
| `InAppBrowser` | três URLs fixas em `inAppBrowserView` | `url_launcher` | não abriu: faixa de erro | links legais |
| `AccountApi` | `deleteMe({appleAuthorizationCode?})` com o código só no corpo | `ApiClient` (U1) | `ApiError` tipado | a chamada |

## Dependências de outras unidades

| Unidade | O que a U13 precisa | Se não estiver pronta |
|---|---|---|
| U2 | `Reauthenticator` (contrato 7) e o acréscimo `AppleAuthorizationCodeSource` | a U13 usa uma implementação que devolve `null`; a exclusão segue sem o campo |
| U3 | o `DELETE /users/me` lendo `appleAuthorizationCode` e revogando na Apple | o servidor ignora o campo; a conta é apagada sem revogar; a U3 precisa estar no ar antes do degrau Internal |
| U12 | registrar a limpeza da lista de recusadas no `AccountDataWiper` | nada a apagar |

## Isolamento

- A exclusão só toca a `Session` pelo `end(deleted)`; a navegação para a L3 vem do estado da sessão, não de uma chamada direta de rota.
- O cartão do WhatsApp fica na aba Integrações da U6, mas tem o seu controller; uma falha do WhatsApp não afeta os cartões da U6.
- O número completo de telefone não sai do `WhatsAppApi`.

## Recursos compartilhados

- **`AppPreferences` da U1:** tema e idioma; mais a marca `runmind_wipe_pending`, que entra na lista de chaves da `AppPreferences`.
- **Armazenamento seguro da U1:** a U13 não escreve; só pede a limpeza.
