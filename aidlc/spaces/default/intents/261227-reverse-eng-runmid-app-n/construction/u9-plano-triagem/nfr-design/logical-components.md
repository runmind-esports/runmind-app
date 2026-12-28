# Componentes lógicos — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md` (frontend-components); `inception/domain-design/decisions.md`, ADR-006; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `performance-design.md` e `security-design.md` desta etapa.

A U9 é uma unidade `ui`: não tem servidor nem infraestrutura própria e não acrescenta dependência. Os componentes ficam em `lib/features/plan/` e `lib/features/triage/`, menos as mudanças em `lib/core/` marcadas.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `PlanApi` | `semana-atual`, `grupo`, `skip`, `retest3km` (GET antes do POST) | `ApiClient` (runmid-api) | `ApiError` para o controller | a chamada |
| `PlanController` (`AsyncNotifier`) | 1 chamada ao abrir, esqueleto, `skip` sem repetição, G3/G4 | `PlanApi`, `PauseMarker`, `Clock` | `ErrorState` com [ Tentar de novo ] | tela do Plano |
| `WeekView.derive` | estado de cada dia no aparelho, `canSkip`, `canReport` | — (função pura) | — | semana |
| `TriageApi` | `POST /corredor/triage` com `sensitive: true` | `ApiClient` | `ApiError` sem corpo | relato |
| `TriageController` (`Notifier`, `autoDispose`) | texto só em memória, 1 POST, limpa no 201 | `TriageApi`, `PauseMarker`, `ErrorReporter` | `failed`, texto mantido | G8 |
| `PrivacyCurtain` | cobre G8 em `inactive` | `WidgetsBindingObserver` | — | G8 |
| `PauseMarker` | `{sub, semana, data}`, apagado nos 5 eventos | `Preferences`, `Session` | leitura falha: sem pausa | semana |
| `ClinicalNotice` | aviso fixo, sem esconder | ARB | — | G8, G10 |
| `TriageValidator`, `RetestValidator` | limites de entrada | — (funções puras) | — | formulários |
| `ApiClient` (U1, **mudança**) | parâmetro `sensitive`, corpo limpo no erro | dio | igual à U1 | todo o app |
| `ErrorReporter` (U1, **mudança**) | `reportFailure(code, error)` sem texto livre | `sentry_flutter` | Sentry fora: o app segue | relatórios |
| `Preferences` (U1, **mudança**) | chave `runmind_triage_pause` e `clearTriagePause()` | `shared_preferences` | valor padrão: sem pausa | semana |

## Isolamento e domínio de falha

- **O texto do relato tem um dono só:** o `TriageController`. Nenhum outro componente recebe o texto; o `PauseMarker` recebe só `semana` e `data`.
- **Plano e triagem separados:** uma falha na triagem não muda a semana; um 201 com `restrito` só invalida o `PlanController`.
- **Sem tela de outra unidade:** G3/G4 navega por `AppRoute.onboarding` (U7); o reteste usa o mesmo endpoint de perfil, não a tela da U7.

## Recursos compartilhados

- **Cliente do `runmid-api`:** o `ApiClient` da U1.
- **`Preferences`:** compartilhadas com tema, idioma, versão mínima e o alerta W13 da U8, com chave própria.
- **Sessão:** `PlanController` e `PauseMarker` escutam `session.changes`.

## Cobertura, i18n e acessibilidade

- **Testes:** os das listas de `performance-design.md` e `security-design.md`; `scripts/check_coverage.sh 60` (NFR5.5).
- **Textos:** estados dos dias, confirmação, aviso clínico e resultados em `app_pt.arb` e `app_en.arb` (NFR6.2).
- **Acessibilidade:** estado do dia em texto e ícone; readaptado lido como "planejado: …, ajustado para: …" por `Semantics(label:)` (NFR10.2).
