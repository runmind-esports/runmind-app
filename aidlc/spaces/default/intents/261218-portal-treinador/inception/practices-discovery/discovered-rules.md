# Regras Descobertas (Portal do Treinador)

> Entrevista resolvida. Só entra aqui o que o humano afirmou como restrição
> inequívoca e hard — preferências e defaults de time (mesmo quando
> explicitamente confirmados) ficam em `team-practices.md`, não aqui.

## Mandated

- ALWAYS construir uma fatia mínima fim-a-fim (walking skeleton) para cada
  capacidade nova desta feature — classificação automática, prescrição em
  grupo, triagem clínica, fila de exceções — antes de entrar em
  implementação de detalhe. Afirmado explicitamente na entrevista (Q2,
  resposta A: "Sim, sempre"), sem exceção por tamanho da capacidade (a
  opção "depende do tamanho" foi descartada em favor de "sempre").

## Forbidden

None.

## Nota

As demais respostas da entrevista (push direto em `main` sem PR, test-after
sem suíte automatizada nova, ESLint apenas gated no CI) são defaults de time
afirmados e documentados em `team-practices.md` — não sobem a
Mandated/Forbidden porque descrevem a prática normal do time, não uma
restrição hard que bloquearia um Bolt ou um merge se violada. A única
resposta que configura uma restrição hard e inequívoca sobre como o
trabalho desta feature deve ser estruturado é a afirmação "sempre" do
walking skeleton (Q2), por isso só ela entra em Mandated.
