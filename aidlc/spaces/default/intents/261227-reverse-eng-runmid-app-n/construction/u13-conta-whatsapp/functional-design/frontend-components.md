# Componentes de tela — U13 u13-conta-whatsapp

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: W6, W7 e W8;
- contratos 6 e 7 de `inception/contract-design/contract-summary.md`.

## Hierarquia

```
AccountTab (W6)                    (rota account, na SettingsShell da U1)
  ProfileHeader                    (foto/iniciais, nome, provedor)
  ThemeSelector                    (Sistema, Claro, Escuro)
  LanguageSelector                 (Português, English)
  LegalLinks                       (Privacidade, Termos, Exclusão de dados)
  SignOutButton                    (da U2)
  DeleteAccountButton
  VersionFooter
DeleteAccountScreen (W7)
AccountDeletedScreen (L3)          (rota accountDeleted)
WhatsAppCard (W8)                  (na aba Integrações, abaixo dos cartões da U6)
```

## Componentes

| Componente | Entradas | O que faz |
|---|---|---|
| `AccountController` | `Session`, `AppPreferences`, `PackageInfo` | perfil do JWT, tema, idioma e versão; troca de tema e idioma na hora |
| `DeleteAccountController` | `AccountApi`, `Reauthenticator` (U2), `Session` | `DELETE /users/me`; em `REAUTH_REQUIRED`, reautentica e repete uma vez; envia `appleAuthorizationCode` quando houver um de menos de 5 min; ao sucesso, encerra a sessão e vai para a L3 |
| `WhatsAppController` | `WhatsAppApi`, `Reauthenticator` | aparelho vinculado; CTA com `init-token` e `wa.me`; desvincular com reautenticação |
| `AccountApi` | `ApiClient` | `deleteMe({appleAuthorizationCode?})` |
| `WhatsAppApi` | `ApiClient` | `initToken()`, `device()`, `unlinkDevice()` |
| `InAppBrowser` | sistema | abre as páginas legais no navegador do app |

## Chaves de teste (`Key`)

`account_theme_<v>`, `account_lang_<v>`, `account_privacy`, `account_terms`, `account_data_deletion`, `account_version`, `account_delete`, `delete_confirm`, `delete_cancel`, `delete_retry`, `account_deleted_home`, `whatsapp_cta`, `whatsapp_unlink`, `whatsapp_retry`.

## Acessibilidade

- Os seletores leem o valor atual. A W7 lê a lista do que será apagado antes dos botões.
- Alvos de 48 dp.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - exclusão: 200 → L3; `REAUTH_REQUIRED` → reautentica e repete uma vez; `false` → nada; segundo `REAUTH_REQUIRED` → erro; `appleAuthorizationCode` enviado só quando recente;
  - WhatsApp: token → `walink`; falha → Tentar de novo; desvincular com reautenticação;
  - idioma e tema na hora.
- **Telas, com teste depois:**
  - W6 com versão e build;
  - W7 com o aviso da loja;
  - L3;
  - cartão do WhatsApp com e sem aparelho.
