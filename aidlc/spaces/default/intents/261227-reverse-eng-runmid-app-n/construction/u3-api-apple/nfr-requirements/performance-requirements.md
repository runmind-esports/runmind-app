# Requisitos de desempenho — U3 u3-api-apple

Fontes: `requirements.md` (NFR9) e `functional-spec.md` (Fluxo 1, passo 4; contrato 1, com 30 s no app).

O NFR9 do inception fala do app. No servidor, o que pesa é o tempo do login, que entra na abertura do app depois do toque em "Entrar com a Apple".

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.1 | Com as chaves da Apple em memória: p95 ≤ 300 ms no servidor, medido do pedido à resposta, com o banco Neon atual. | log de duração do Gin no Cloud Run, na primeira semana |
| NFR9.2 | A busca das chaves da Apple (`https://appleid.apple.com/auth/keys`) tem limite de 5 s e no máximo uma busca em andamento por vez. Pedidos simultâneos esperam a mesma busca (`singleflight`). | teste com 20 pedidos simultâneos e um servidor de chaves falso → 1 busca |
| NFR9.3 | As chaves ficam em memória por até 24 h. Um `kid` desconhecido força uma busca, no máximo uma por minuto, para que um token com `kid` inventado não vire uma busca por pedido. | teste com 50 `kid` inventados em 1 min → 1 busca |
| NFR9.4 | O pior caso, com chaves vencidas e a Apple lenta, fica abaixo de 6 s, bem dentro dos 30 s do app. | teste com o servidor falso atrasando 5 s |
| NFR9.5 | A resolução da conta faz no máximo 3 consultas: pelo `sub`, pelo e-mail e a gravação. Ela usa o índice único de `apple_user_id` e o índice já existente de e-mail. | revisão da migração e do código |
