# Requisitos de desempenho e confiabilidade — U8 u8-chat

Fontes: `construction/u8-chat/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 6, máquina de estados e casos de borda; `construction/u8-chat/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9 ("listas rolam sem travar com 500 itens"); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6 e "Erros, tempos limite e repetição"; `construction/u1-esqueleto/nfr-requirements/performance-requirements.md` (NFR4.4, NFR9.1).

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.2 | A lista de conversas com 500 itens rola sem travar: no sabor `prod`, modo profile, num Android intermediário (o mesmo aparelho de referência da U1), o percentil 90 do tempo de build e o de raster por quadro ficam em até 16 ms, e no máximo 5% dos quadros perdem o orçamento [assumption: limiares propostos aqui; a requirements só diz "sem travar"]. | Teste de integração `conversation_list_scroll_perf_test` com `traceAction` e resumo de `FrameTiming`, rodado no aparelho e registrado no checkpoint da U8 |
| NFR9.3 | A lista só desenha o que está na tela (construção sob demanda): com 500 itens carregados, menos de 50 linhas de conversa existem na árvore de widgets ao mesmo tempo. | Teste de widget `conversation_list_lazy_test` que conta os `ConversationTile` montados |
| NFR9.4 | Paginação de 30 por página; a próxima página é pedida a 5 itens do fim; no máximo 1 pedido de página em andamento; nenhuma página pedida duas vezes. | Teste de unidade do `ConversationsRepository` com rolagem simulada e contador de chamadas |
| NFR9.5 | A conversa aberta também é construída sob demanda; um bloco grande (tabela com 200 linhas) rola dentro do próprio bloco, e a rolagem da conversa continua dentro da meta de NFR9.2. | Teste de widget com tabela de 200 linhas; medição no mesmo teste de integração de NFR9.2, com uma conversa de 100 mensagens |
| NFR9.6 | Imagens de blocos e miniaturas de anexos são decodificadas no tamanho em que aparecem (`cacheWidth`/`ResizeImage`), nunca no tamanho original. | Teste de widget que confere o `ImageProvider` redimensionado |
| NFR9.7 | Anexos são validados no aparelho antes de qualquer envio: tipo, 20 MB cada, 32 MB no total e no máximo 5. Anexo inválido não gera chamada de rede. | Teste de unidade do `AttachmentValidator` nos limites (20 MB, 20 MB + 1 byte, 32 MB no total, 6 arquivos) e contador de chamadas zerado |
| NFR4.5 | Envio de texto e de anexos usa o limite de 120 s; as demais chamadas da U8, 30 s. Ao estourar, ou em rede/5xx, a mensagem fica "Não enviada" com [ Tentar de novo ], que reenvia o mesmo conteúdo na mesma conversa. Sem repetição automática; toque duplo não reenvia. | Teste de unidade do `ChatController` com resposta atrasada, `noConnection` e `server(503)`; teste de toque duplo com 1 chamada só |
| NFR4.6 | 429 (`ApiError.rateLimited`) ou saldo esgotado leva ao cartão C8 com [ Fazer upgrade ] (rota `plans`), sem repetir o envio. | Teste de unidade do `ChatController` com 429 e com resposta de saldo esgotado |
| NFR4.7 | Falha numa página da lista mantém os itens carregados e mostra uma linha de erro com [ Tentar de novo ]. Renomear, mover, excluir e as ações de projeto só mudam a lista depois do sucesso; na falha mostram a faixa de erro com [ Tentar de novo ]. | Testes de unidade do `ConversationsRepository` com falha na página 3 e em cada ação |
| NFR4.8 | Conversa excluída (404 ao abrir ou excluída em outra tela) volta ao chat vazio, sem tela presa. | Teste de unidade do `ChatController` com 404 no `GET /conversations/{id}` |

## O que não se aplica à U8

- **Streaming:** não há (CHAT-06); o carregamento fica visível até a resposta completa.
- **Meta de abertura a frio:** é da U1 (NFR9.1).
- **Carga de servidor:** o `chat-agent` não muda (C-T1).
