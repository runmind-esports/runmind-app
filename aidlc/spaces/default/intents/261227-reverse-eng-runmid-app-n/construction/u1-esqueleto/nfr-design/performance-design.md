# Desenho de desempenho e de resiliência da sessão — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions); `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec), seções 2, 5, 6 e 8; `inception/contract-design/contract-summary.md` (contract-summary), "Erros, tempos limite e repetição".

## Renovação única (NFR4.1, NFR4.2)

```
401 comum chega
  se não há renovação em curso: abre uma (Future compartilhado)
  espera o Future
    ok        -> repete a chamada uma vez com o token novo
    recusa    -> Session.end(expired); chamada termina unauthorized
    transitória -> tokens mantidos; chamada termina noConnection/timeout/server
  se a repetição volta 401 -> Session.end(expired), sem novo refresh
```

- **Um `Future` por vez:** a Session guarda o `Future` da renovação em curso; quem chega enquanto ele existe espera o mesmo. Ao terminar, o `Future` é limpo.
- **401 tardio (geração do token):** toda chamada guarda qual access token levou. Num 401, se o token atual da Session já é diferente do que a chamada levou, a renovação já aconteceu: a chamada só repete com o token atual, sem abrir outro refresh. Assim, um 401 que chega depois do fim da renovação não gera um segundo refresh, e 10 × 401 dão exatamente 1 refresh mesmo com respostas espalhadas no tempo.
- **Fila:** as chamadas que esperam não vão ao servidor; com 10 × 401, sai 1 refresh e 10 repetições.
- **Cliente separado, mesma sessão:** o refresh usa um cliente sem o interceptador de 401, para não renovar a si mesmo, mas leva o mesmo `CancelToken` da sessão atual. Além disso, a Session só grava o resultado do refresh se a sessão que o pediu ainda for a atual (um número de sessão que muda a cada `clear()`); um refresh que termina depois de sair ou de encerrar é descartado sem gravar nada (NFR2.6).
- **Classificação:** 401 e 400 do `cara-cracha` são recusa; sem rede, tempo limite e 5xx são falha transitória.

## Tempos limite e repetição (NFR4.4)

| Chamada | Tempo limite | Repetição automática |
|---|---|---|
| Toda chamada | 30 s no total, medido por um temporizador do NetworkCore em volta da chamada (os tempos por fase do dio ficam em 30 s cada, e o temporizador total cancela a chamada ao estourar) | só a uma vez depois da renovação |
| `POST /api/v1/chat/message` | 120 s no total, do mesmo jeito | nenhuma; [ Tentar de novo ] na tela |
| `POST /api/auth/refresh` | 30 s no total | nenhuma |

Não há circuit breaker nem repetição com espera crescente na U1: cada erro chega à tela como `ApiError`, e o corredor decide [ Tentar de novo ] (NFR4.3).

## Cancelamento

- Cada chamada leva um `CancelToken` da sessão atual. Ao encerrar a sessão, o token é cancelado e todas as chamadas em curso terminam sem atualizar a tela.
- Resposta que chega depois do cancelamento é ignorada.

## Arranque (NFR9.1)

1. Lê sabor, preferências e versão mínima de `shared_preferences` (síncrono depois do primeiro carregamento).
2. Lê os tokens do armazenamento seguro.
3. Desenha a primeira tela sem esperar rede. Só a renovação de um token vencido mostra o carregamento.
4. Inicia o Sentry em paralelo, sem bloquear a primeira tela.

**Medição:** o tempo da abertura até a primeira tela desenhada é medido no sabor `prod` em release num Android intermediário e anotado no checkpoint da U1. Não há meta numérica na U1; a meta é decidida antes da U14.

## Estado da tela (NFR4.3)

- **Erros:** todo `ApiError` vira uma das três saídas: `StatusBanner` com [ Tentar de novo ], [ Cancelar ] na L4 ou [ Abrir a loja ] na M1.
- **Providers do Riverpod:** os da U1 expõem `AsyncValue`; a tela trata carregando, dado e erro, e nunca fica em branco.
