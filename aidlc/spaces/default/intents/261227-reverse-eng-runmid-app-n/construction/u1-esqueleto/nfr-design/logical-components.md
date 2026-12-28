# Componentes lógicos — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `security-design.md` e `performance-design.md` desta etapa.

A U1 é uma unidade `ui`: não tem servidor nem infraestrutura própria. Os componentes abaixo são partes do app, com o domínio de falha e o alcance de cada uma.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `BuildConfig` | URLs por sabor, DSN, faixa STAGING | `--dart-define-from-file` | app não inicia com configuração inválida: erro claro no arranque, nomeando a chave | todo o app |
| `SecureStore` | tokens e fluxo pendente | `flutter_secure_storage` | leitura falha: tenta de novo uma vez; se falhar de novo, vai à L1 sem apagar nada, para a próxima abertura tentar outra vez | sessão |
| `Preferences` | tema, idioma, versão mínima | `shared_preferences` | leitura falha: valores padrão | aparência |
| `Session` | estado da sessão, renovação única, `clear()` | `SecureStore`, cliente de refresh | recusa encerra; falha transitória mantém | todo o app autenticado |
| `NetworkCore` | clientes dio, interceptadores, `ApiError`, `CancelToken` | `Session`, `BuildConfig` | erro tipado para a tela | a chamada que falhou |
| `ProviderReturns` | fluxo pendente, porta única de `runmind://` | `SecureStore`, `flutter_web_auth_2`, `app_links` | link descartado; login volta a pronto | login |
| `RouteGuard` | guarda de rotas, M1 | `Session`, `Preferences`, `ProfileGate` | — (derivado do estado) | navegação |
| `ErrorReporter` | Sentry com `beforeSend` | `BuildConfig` | sem DSN ou Sentry fora do ar: o app segue | relatórios |
| `scripts/check_coverage.sh` | piso de 60% | relatório de cobertura | falha a verificação da unidade | entrega |
| `scripts/check_secrets.sh` | segredos no código | código e `env/` | falha o Build and Test (não faz parte do comando de verificação de cada unidade) | entrega |

## Isolamento

- Só `Session` escreve tokens; só `ProviderReturns` escreve o fluxo pendente. Os outros leem por interface (contrato 6).
- `NetworkCore` não conhece telas; as telas não conhecem dio, só `ApiError`.
- `ErrorReporter` nunca recebe objetos de `Session` ou de `ProviderReturns`, só o `sub`.

## Recursos compartilhados

- **Armazenamento seguro:** compartilhado por `Session` e `ProviderReturns`, com chaves separadas.
- **Cliente de refresh:** separado dos clientes de serviço, sem o interceptador de 401.
