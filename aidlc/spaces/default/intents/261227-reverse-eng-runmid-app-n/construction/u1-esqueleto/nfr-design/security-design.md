# Desenho de segurança — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions); `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec), R7–R13a; `inception/contract-design/contract-summary.md` (contract-summary), contrato 5; respostas Q1–Q2 de `nfr-design-questions.md`.

## Camadas de defesa

```
+------------------------------------------------------------+
| Configuração de build (por sabor, --dart-define-from-file) |
|   URLs HTTPS, DSN do Sentry; nenhum client_secret         |
+------------------------------------------------------------+
| NetworkCore (dio)                                          |
|   HTTPS, tempos limite, token injetado, sem log de auth    |
+------------------------------------------------------------+
| Session + ProviderReturns                                  |
|   flutter_secure_storage: tokens e fluxo pendente          |
+------------------------------------------------------------+
| Sentry                                                     |
|   filtro antes do envio: só sub, sem token nem URL         |
+------------------------------------------------------------+
| Plataforma                                                 |
|   Keychain (iOS), Keystore (Android), backup desligado     |
+------------------------------------------------------------+
```

<!-- Texto alternativo: cinco camadas, de cima para baixo: configuração de build sem segredo; NetworkCore com HTTPS, tempos limite e sem log de auth; Session e ProviderReturns no armazenamento seguro; Sentry com filtro antes do envio; plataforma com Keychain, Keystore e backup desligado. -->

## Armazenamento (NFR2.1, NFR2.5, NFR2.6)

| Dado | Onde | Proteção |
|---|---|---|
| `runmind_access_token`, `runmind_refresh_token`, `runmind_username` | `flutter_secure_storage` | iOS: Keychain com acessibilidade "depois do primeiro desbloqueio, só neste aparelho". Android: Keystore com cifra do próprio pacote |
| Fluxo pendente do login (provedor, propósito, `startedAt`, `expiresAt`) | `flutter_secure_storage`, chave própria | Sem token; apagado ao aceitar, cancelar ou expirar |
| Tema, idioma, versão mínima | `shared_preferences` | Não são segredos |

- **Backup no Android [Q1]:** o app desliga o backup inteiro (`allowBackup="false"` e regras de extração de dados vazias para nuvem e para troca de aparelho). Tema e idioma voltam ao padrão depois de restaurar o aparelho, e o corredor entra de novo.
- **Backup no iOS:** os itens do Keychain com "só neste aparelho" não migram no backup.
- **Encerramento da sessão:** um único método `clear()` apaga os três valores dos tokens e o fluxo pendente e, só depois, a Session publica `ended`. Assim, nenhuma tela vê a L1 com token ainda gravado.

## Retorno do login (NFR2.5)

- **Uma porta só:** todo link `runmind://oauth/callback` passa pelo ProviderReturns. O `flutter_web_auth_2` devolve o retorno quando a sessão do navegador termina; o `app_links` entrega o link quando ele chega no arranque a frio ou com o app em segundo plano.
- **Fora do roteador:** o deep linking automático do Flutter fica desligado (`FlutterDeepLinkingEnabled` = false no iOS e `flutter_deeplinking_enabled` = false no Android), então o go_router nunca recebe o link. O roteador não tem rota para `oauth/callback` e não registra o caminho de links recebidos; a navegação depois do login vem só da mudança da Session.
- **Temporizador do fluxo:** o ProviderReturns dono do fluxo pendente agenda o fim dos 5 minutos a partir do `startedAt`. No arranque, um fluxo gravado com `expiresAt` passado é apagado; um ainda válido tem o temporizador reagendado pelo tempo que falta.
- **Sem processamento duplo:** o ProviderReturns guarda o fluxo pendente uma vez. O primeiro link que casa encerra o fluxo; um segundo link igual (pelas duas vias) não acha fluxo e é descartado sem efeito.
- **Validação, em ordem:** existe fluxo do Google com propósito login → não passou de 5 minutos → os quatro parâmetros estão preenchidos → o `accessToken` é JWT legível com `exp` futuro → o `username` do link é igual ao do JWT. Qualquer falha descarta o link sem gravar nada.
- **Nada de log:** o link e seus parâmetros não passam pelo logger nem pelo Sentry; em erro, o evento leva só o motivo ("sem fluxo", "expirado", "parâmetro faltando", "JWT inválido", "username diferente").

## Rede (NFR2.3, NFR2.2)

- **Clientes:** um cliente dio por serviço, com a URL base do sabor, sempre `https://`.
- **Tempos limite:** 30 s; 120 s no envio do chat.
- **Interceptadores:** token, renovação única, 426 e tradução para `ApiError`.
- **Sem pinning e sem detectar root/jailbreak:** risco aceito (security-requirements).
- **Log de depuração:** só no sabor `staging` em modo debug, e nunca com o cabeçalho `Authorization`, o corpo das rotas de auth ou o texto das mensagens do chat.

## Sentry (NFR8.1)

- **`beforeSend` e `beforeBreadcrumb`:** filtram todo evento e breadcrumb antes do envio, por lista do que pode ir, não do que não pode.
  - Deixa: versão, build, sabor, modelo do aparelho, o `sub` como `user.id`, o tipo da exceção e a pilha de chamadas.
  - Mensagens de exceção: substituídas pelo tipo e, num `DioException`, pelo tipo do erro, o método, o status e o caminho da URL sem query string; corpo, cabeçalhos e dados do pedido e da resposta nunca vão.
  - Breadcrumbs: só os de navegação, com o nome da rota; os de HTTP vão sem query string; os de console e qualquer um com `runmind://` são descartados.
  - Rede de segurança: depois do filtro, qualquer texto restante que pareça JWT, refresh token (sequência longa sem espaço, com mais de 32 caracteres) ou URL `runmind://` é trocado por `[removido]`.
  - Remove sempre: `username`, `email`, `userId` do link, IP, cookies e o texto das mensagens do chat.
- **Coleta:** só crashes e erros não tratados; sem rastreamento de desempenho; sem DSN, desligado.

## Segredos no código (NFR2.4) [Q2]

- `scripts/check_secrets.sh` procura no código e na configuração: `client_secret`, chaves privadas (`BEGIN ... PRIVATE KEY`), chaves de serviço do Google (`"type": "service_account"`) e arquivos `env/*.json` com valores de produção commitados.
- Ele roda no Build and Test (uma vez para todas as unidades concluídas, sobre o `runmind-app-flutter`) e falha a etapa se achar algo. Não faz parte do comando de verificação de cada unidade, que você aprovou só com o Flutter. A busca no APK/IPA antes do envio continua na U14.
- Os arquivos de configuração por sabor ficam em `env/`. Só os de exemplo vão para o git; o `.gitignore` cobre os reais.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Token vazado em log ou Sentry | Logger e `beforeSend` sem token; sem log de auth | NFR2.2, NFR8.1 |
| Token copiado do backup | Keychain "só neste aparelho"; backup do Android desligado | NFR2.1 |
| App falso recebe `runmind://` | Fluxo pendente de 5 min e validação do JWT e do username; risco aceito | NFR2.5 |
| Interceptação de rede | HTTPS com a confiança do sistema | NFR2.3 |
| Segredo no código | `check_secrets.sh` desde a U1; busca no binário na U14 | NFR2.4 |
| Token esquecido depois de sair | `clear()` antes de publicar `ended` | NFR2.6 |
