# Resumo do código — U13 u13-conta-whatsapp

Repositório: `runmind-app-flutter` (sem commit, como pedido). Backend intocado; nenhum pacote novo; `ios/` e `android/` não foram tocados.

## O que foi construído

- **Aba Conta (W6)** em `lib/features/account/`: topo com iniciais, nome, e-mail quando existe e "Entrou com <provedor>"; seletores de tema e idioma aplicados na hora (sem rede); Privacidade, Termos e Exclusão de dados no navegador do app (`LaunchMode.inAppBrowserView`, URLs fixas em `LegalLinks`); Sair (o `SignOutAction` da U2 chega por `onSignOut`, montado em `lib/app/route_screens.dart`); "Excluir conta"; rodapé "Versão <versão> (<build>)".
- **Exclusão de conta (W7 → L3)**: `DeleteAccount` pega o código recente da Apple; conta Apple sem código faz um novo Sign in with Apple antes do `DELETE` (cancelar → nada enviado); `REAUTH_REQUIRED` → uma reautenticação e uma repetição; 200 → `AccountDataWiper.wipe(sub)` (U12: `RejectedPurchases.clearAll`) e `Session.end(deleted)`; a guarda de rotas leva à L3, e [ Voltar ao início ] volta ao L1. W7 é empurrada pela aba Conta, sem rota nova.
- **Cartão do WhatsApp (W8)** em `lib/features/whatsapp/`, no fim da aba Integrações (`IntegrationsTab(trailing:)`): CTA com `init-token` e `wa.me` (só https e host exato, `WalinkPolicy`), aparelho mostrado só com "final 1234" (máscara no parse do DTO), desvincular só depois do `ConfirmDialog`, com reautenticação uma vez.
- **Core**: `ApiClient.delete` aceita `data`; `Session` guarda `runmind_login_provider` (as três chamadas de `Session.save` passam o provedor), publica `SessionEnded` num `finally` e grava `runmind_wipe_pending` se o `clear()` falhar (o próximo `restore()` limpa antes de ler); `GuardInput.accountDeleted`; `installedBuildNumber`; filtro do Sentry passa a remover token `runmid-init-...`, telefone (10 a 15 dígitos) e `appleAuthorizationCode=`.
- Textos PT-BR/EN nos ARB.

## Decisões do usuário aplicadas

1. `runmid_login_provider` gravado no secure store a cada login (chave `runmind_login_provider`, apagada pelo `clear()`); sessão antiga sem a chave conta como "não Apple".
2. Login novo com outro provedor sem código da Apple: a exclusão segue sem o campo.
3. W7 aberta pela aba Conta, sem rota nova.

## Testes e verificação

- Ordem do Testing Contract: lógica com teste antes (RED registrado: falha de compilação por símbolo ausente, ou asserção falhando, por exemplo `route_guard_account_deleted_test` "Expected: false / Actual: true", `error_reporter_account_test` com o telefone e o token ainda no evento, `account_repository_impl_test` sem o código); telas com widget e integração depois.
- Cerca de 135 testes novos/ajustados (unidade, widget e 6 de integração em `test/integration/u13_account_whatsapp_test.dart`).
- Comando da U13 (`unit-test-instructions.md`): **541 testes, todos passando**.
- `flutter test --coverage` na suíte inteira: **758 testes passando**; `./scripts/check_coverage.sh 60`: **91,22%** (4594 de 5036 linhas), piso atendido. A rodada de cobertura só da U13 não foi feita à parte: a suíte inteira a contém.
- `flutter analyze`: **sem problemas**.
- `pubspec.yaml`: não alterado por esta unidade.

## Desvios

- **Sem commits**: o pedido da tarefa proíbe commit; as mensagens `test(u13-NN)`/`feat(u13-NN)` do plano não foram criadas.
- **Provider `routeGuardProvider`** (`lib/core/providers.dart`, sobrescrito em `startup.dart`): fiação para a L3 chamar `leaveAccountDeleted()` sem importar o app; não é dado novo.
- **Providers de relato** `accountFailureReporterProvider` e `whatsAppFailureReporterProvider` (apontam para `ErrorReporter.reportApiFailure`), para os testes gravarem os códigos; mesmo padrão da U6.
- **`accountDataWiperProvider`** no core, preenchido no arranque com a limpeza da U12.
- `UnlinkDevice` devolve `Result<bool>` (`true` desvinculado, `false` reautenticação cancelada), sem tipo novo de resultado.
- `AccountController` tem como estado o `UserProfile` existente e expõe provedor, versão e build por getters, sem novo tipo de estado.
- `startApp` ganhou `installedBuildNumber` obrigatório; o `AppHarness` passa `'1'`.
- `test/app/app_shell_test.dart` passou a esperar a aba Conta em vez de "Em breve".
- Fixtures JSON em `test/features/{account,whatsapp}/fixtures/` não foram criadas: as respostas simuladas ficam inline nos testes.
- Uma edição (route guard, etapa 2) foi feita por script de shell em vez da ferramenta de edição; o resultado é o mesmo.
