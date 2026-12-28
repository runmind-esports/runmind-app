# Requisitos de desempenho e confiabilidade da sessão — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec), seções 2, 5, 6 e 8; `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), "Erros, tempos limite e repetição"; `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` (technology-stack); resposta Q2 de `nfr-requirements-questions.md`.

## Requisitos

| ID | Requisito | Verificação |
|---|---|---|
| NFR4.1 | Renovação única: com 10 chamadas recebendo 401 ao mesmo tempo, sai exatamente 1 chamada a `POST /api/auth/refresh`, e as 10 são repetidas uma vez com o token novo. | Teste de unidade com um servidor simulado que conta as chamadas de refresh |
| NFR4.2 | Falha transitória da renovação (sem rede, tempo limite, 5xx) não encerra a sessão; recusa (401/400) ou segundo 401 encerra (functional-spec, R12a, R13, R13a). | Teste da máquina de estados da sessão para os três casos |
| NFR4.3 | Nenhuma tela da U1 fica sem saída: todo erro de rede ou de servidor mostra mensagem e uma ação ([ Tentar de novo ], [ Cancelar ] ou [ Abrir a loja ]). | Testes de widget da L1, do chat mínimo e da M1 com cada `ApiError` |
| NFR4.4 | Tempos limite: 30 s em toda chamada e 120 s no envio de mensagem do chat; ao estourar, a chamada termina com `timeout`, sem repetição automática. | Teste do cliente HTTP com resposta atrasada |
| NFR9.1 | Sem meta numérica de abertura a frio na U1 [Q2]. O arranque desenha a primeira tela sem esperar rede, exceto a renovação de um token vencido, que mostra carregamento enquanto roda. O tempo até a primeira tela é medido no sabor `prod` em modo release num Android intermediário, e a meta é decidida antes da U14. | Medição registrada no checkpoint da U1; meta revista antes da U14 |

## O que não se aplica à U1

- **Listas com 500 itens (parte de NFR9):** a U1 não tem lista paginada. Vale para a U8 (conversas) e a U11 (histórico).
- **Carga e escala de servidor:** a U1 não tem servidor; os serviços já existem e não mudam (C-T1).
