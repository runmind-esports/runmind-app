# Desenho de desempenho e de resiliência — U7 u7-onboarding

Fontes: `construction/u7-onboarding/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions); `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 4; `construction/u7-onboarding/functional-design/frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 10 e "Erros, tempos limite e repetição"; código do `runmind-app-flutter` conferido em 27/dez/2026 (`lib/main.dart`, `lib/app/startup.dart`, `lib/core/network/api_client.dart`, `lib/core/routing/route_guard.dart`).

## Chamadas de rede do fluxo (NFR9.2, NFR4.4)

A U7 faz só duas chamadas. Avançar e voltar entre perguntas nunca toca a rede.

| Chamada | Quando | Tempo limite | Repetição automática |
|---|---|---|---|
| `GET /api/v1/training/profile` (`TrainingProfileGate`) | no arranque com sessão e a cada nova sessão ou `sub` | **5 s** no arranque, passado como `timeout:` ao `ApiClient.get`; 30 s (padrão da U1) nas outras vezes | nenhuma; estouro = falha aberta (`true`) |
| `POST /api/v1/training/profile` (`OnboardingApi.saveProfile`) | "Enviar" na última pergunta | 30 s (padrão da U1, `ApiClient.defaultTimeout`) | nenhuma; [ Tentar de novo ] em O10c |

**Por que 5 s no arranque:** o `main.dart` já desenha a `_StartupScreen` antes de `startup()` terminar, e o `startup.dart` espera o `ProfileGate` antes de montar a guarda. Com o gate real, 30 s de espera numa rede ruim deixaria o corredor na tela de arranque. Com 5 s, o pior caso é cair no chat (falha aberta, NFR4.6), o mesmo que a web faz. A medição da abertura a frio continua sendo a da U1 (NFR9.1): a U7 só acrescenta essa consulta depois da primeira tela.

## Guarda do perfil (NFR4.6, NFR9.3)

```
hasTrainingProfile()
  cache[sub] existe        -> devolve cache, sem rede
  GET /training/profile
    Ok(200)                -> true
    Err(invalid PROFILE_NOT_FOUND) -> false
    qualquer outro Err     -> true   (falha aberta, não grava no cache)
  grava cache[sub] só para 200 e 404
```

- **Como o 404 é reconhecido:** o `ApiClient` devolve `ApiError.invalid(code:, message:)` sem o status. O `runmid-api` responde o 404 desta rota com `{"code": "PROFILE_NOT_FOUND"}` (`internal/training/adapters/handler.go`, conferido), então o gate compara o `code`. Também aceita `http_404`, que o `ApiClient` usa quando o corpo vem sem `code`.

- **Cache em memória, por sessão:** um `Map<String, bool>` com no máximo uma entrada, dentro do `TrainingProfileGate`. É limpo quando a `Session` publica `ended` ou quando o `sub` atual é outro (escuta `session.changes`).
- **Falha aberta sem cache:** um erro devolve `true` mas não grava; a próxima sessão tenta de novo. Assim, um 500 não marca para sempre uma conta sem perfil como "com perfil".
- **Depois do 200 do envio:** `markHasProfile(sub)` grava `true` no cache e faz `RouteGuardState.hasProfile = true` (o setter já existe e chama `notifyListeners()`), sem nova chamada.
- **Chamadas concorrentes:** se duas avaliações chegam juntas, a segunda espera o mesmo `Future` em curso (um `Future` por `sub`), como na renovação da U1. Isso garante "no máximo 1 GET por sessão".

## Rascunho sem bloquear o "Continuar" (NFR9.2, NFR4.8)

- **Estado em memória primeiro:** o `OnboardingController` (Riverpod `Notifier`) atualiza as respostas e o passo na hora; a tela muda no mesmo quadro.
- **Gravação em segundo plano:** cada mudança chama `OnboardingDraft.save()` sem `await` na ação de "Continuar" (`unawaited`). As gravações passam por uma fila de um lugar só: se chega uma nova enquanto outra está em curso, só a última é gravada (último vence). Isso evita 10 escritas no Keychain em sequência quando o corredor avança rápido.
- **Falha na gravação:** é ignorada para a tela (o fluxo segue) e vai ao `ErrorReporter` só com o tipo da exceção. O pior caso é perder a retomada, não as respostas da sessão atual.
- **Retomada:** na entrada de `onboarding`, o controller lê o rascunho uma vez (`OnboardingDraft.load(sub)`) e abre na primeira pergunta sem resposta. Enquanto lê, mostra o `LoadingSkeleton` da U1; se a leitura falhar, começa do O0.

## Envio e falhas (NFR4.5, NFR4.7)

| Resultado do envio | Estado do controller | Rascunho | Tela |
|---|---|---|---|
| `Ok` (200) | `Enviado` | apagado | segue para Conectar apps escolhidos, depois revelação ou chat |
| `noConnection`, `timeout`, `server(_)`, `invalid(_)`, `rateLimited` | `ErroEnvio(erro)` | intacto | O10c com `StatusBanner` e [ Tentar de novo ] |
| `unauthorized` | — | apagado pela U1 (`clear()`) | a guarda leva à L1 |
| `upgradeRequired` | — | intacto | M1 da U1 |

- **Botão desligado durante o envio:** "Enviar" e [ Tentar de novo ] ficam desligados enquanto o `Future` está em curso, então um toque duplo não gera dois POST.
- **Depois do 200, conexões:** cada provedor escolhido abre `ProviderReturns.register(..., purpose: connect)` e espera `await(flow)`, um de cada vez. `cancelado` e `expirado` seguem para o próximo passo; nenhum deles desfaz o perfil (NFR4.7). Com o app fechado nessa hora, a guarda já vê `hasProfile = true` e leva ao chat.

## Revelação (O11/O12)

- `AnimationController` do Flutter, sem dependência nova. Duração total de até 3 s [assumption: o plano de código usa o tempo da `AhaMomentScreen.tsx` da web].
- Com "reduzir movimento" do sistema ligado (`MediaQuery.disableAnimations`), os marcos aparecem já no estado final.

## Testes de desempenho e resiliência (escritos antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `training_profile_gate_test.dart`: `200 → true`, `404 → false`, `500 → true sem cache`, `timeout → true` | NFR4.6 |
| `training_profile_gate_test.dart`: `3 avaliações → 1 GET`, `após markHasProfile → 0 GET`, `troca de sub → novo GET`, `2 avaliações simultâneas → 1 GET` | NFR9.3 |
| `onboarding_controller_test.dart`: `envio com timeout/noConnection/server(500)/invalid → ErroEnvio, rascunho intacto, 1 chamada` | NFR4.5 |
| `onboarding_controller_test.dart`: `conexão cancelada/expirada após 200 → segue para o fim` | NFR4.7 |
| `onboarding_draft_test.dart`: `retomada abre na primeira sem resposta`; `last-write-wins com 3 saves seguidos → 1 escrita final` | NFR4.8, NFR9.2 |
| `onboarding_flow_test.dart` (widget): `SecureStore atrasado 500 ms → próxima pergunta antes da gravação` | NFR9.2 |
