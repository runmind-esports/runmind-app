# Desenho de desempenho e de resiliência — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md` (R-03 resolvido aqui); `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec), fluxos 1 a 3 e máquinas de estados; `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 7 e "Erros, tempos limite e repetição"; o código do `runmind-app-flutter`: `lib/core/session/session.dart` (`end`), `lib/core/storage/secure_store.dart` (`clear`), `lib/core/storage/preferences.dart` e `lib/main.dart` (`PackageInfo`), conferidos em 27/dez/2026.

## Tema, idioma e rodapé sem rede (NFR9.8)

- O `MaterialApp` da U1 observa o provider da `AppPreferences` (`themeMode`, `locale`). Trocar o valor grava em `shared_preferences` e muda o provider; o quadro seguinte já sai no tema e no idioma novos, inclusive numa folha aberta, porque ela está debaixo do mesmo `MaterialApp`.
- Nenhuma chamada de rede na troca: os textos do servidor continuam como vieram (AC10.1.2).
- **Rodapé:** o `PackageInfo` lido no arranque (`main.dart`) fica num provider; a W6 só o lê. Sem rede e sem nova leitura da plataforma.

## Exclusão com reautenticação (NFR4.12, NFR4.13)

```
excluir():
  se operação em curso -> retorna (segundo toque não faz nada)
  r = deleteMe(code: apple.takeRecent())
  se r == reauthRequired:
     ok = reauthenticator.reauthenticate()
     se !ok -> volta a confirmando, sem erro, sem novo DELETE
     r = deleteMe(code: apple.takeRecent())     # uma vez só
     se r == reauthRequired -> "Não foi possível excluir agora"
  se r == 200 -> encerrarConta()
  senão -> erro com [ Tentar de novo ]
```

- O `DeleteAccountController` guarda o `Future` da operação em curso; [ Excluir minha conta ] fica desativado enquanto ele existe.
- O `WhatsAppController` segue a mesma forma para o desvincular: [ Desvincular ] desativado durante a chamada e uma só reautenticação.

## Tempos limite e saídas (NFR4.14)

| Chamada | Tempo limite | Repetição | Em falha |
|---|---|---|---|
| `DELETE /users/me` | 30 s (U1) | só a de `REAUTH_REQUIRED`, uma vez | W7 aberta, "Não foi possível excluir agora" + [ Tentar de novo ] |
| `POST /whatsapp/init-token` | 30 s | nenhuma | erro + [ Tentar de novo ] |
| `GET /whatsapp/device` | 30 s | nenhuma | erro + [ Tentar de novo ]; 404 `DEVICE_NOT_FOUND` não é erro, é `semAparelho` |
| `DELETE /whatsapp/device` | 30 s | só a de `REAUTH_REQUIRED`, uma vez | faixa de erro + [ Tentar de novo ] |

Os testes de widget cobrem cada linha com `timeout`, `noConnection` e `server(500)`.

## Encerrar a conta depois do 200 (NFR4.15; R-03)

O servidor já apagou a conta. A partir daí, nada pode deixar o corredor preso numa sessão viva:

```
encerrarConta():
  AccountDataWiper.wipe(sub)        # cada limpeza em try; erro vai ao Sentry só com o tipo
  Session.end(deleted)              # sempre publica ended(deleted), mesmo se a limpeza falhar
  -> o RouteGuard leva à rota accountDeleted (L3)
```

| Passo | Se falhar | O que garante a saída |
|---|---|---|
| `AccountDataWiper` (dados da conta de outras unidades) | segue para o próximo passo | cada limpeza tem o seu `try`; nenhuma impede `Session.end` |
| `SecureStore.clear()` dentro de `Session.end` | `Session.end` grava `runmind_wipe_pending` nas preferências e publica `ended(deleted)` do mesmo jeito | **mudança na U1:** hoje `end` espera o `clear()` antes de publicar, então uma exceção ali deixaria a sessão sem publicar. O `end` passa a publicar num `finally` |
| Próxima abertura com `runmind_wipe_pending` | — | `Session.restore()` vê a marca, apaga o armazenamento seguro antes de ler os tokens e tira a marca; o corredor cai na L1 |
| Chamadas de outras unidades em curso | — | `Session.end` cancela o `CancelToken` da sessão (U1); respostas que chegam depois são ignoradas |

- A L3 aparece em todos os casos. A marca `runmind_wipe_pending` é só um booleano, sem dado do corredor.
- Tema e idioma ficam (NFR2.19).
- Teste de unidade: 200 → `clear()` lança exceção → estado `ended(deleted)` publicado, marca gravada, rota `accountDeleted`; segunda abertura apaga e cai na L1.
