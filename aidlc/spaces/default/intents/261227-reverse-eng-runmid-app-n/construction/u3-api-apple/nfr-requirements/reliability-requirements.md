# Requisitos de confiabilidade — U3 u3-api-apple

Fontes: `requirements.md` (NFR4 e NFR7), `functional-spec.md` (BR1.3 e BR2.4) e `project.md` (Forbidden: sem deploy de backend na janela de rollout).

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.1 | **Apple fora do ar.** Se o `kid` está em memória, o login segue normalmente. Só sem nenhuma chave que sirva a resposta é 503 `APPLE_UNAVAILABLE`, e o app mostra L6 com "Tentar de novo" (BR1.3). | teste com o servidor falso fora do ar e cache cheio → 200 |
| NFR4.2 | **Banco fora do ar ou lento.** A resolução da conta tem limite de 5 s. Estourou, responde 500 sem dado pessoal e não deixa conta pela metade, porque cada gravação é um comando só. | teste com banco travado |
| NFR4.3 | **Pedidos simultâneos.** Dois pedidos com o mesmo `sub` novo geram uma conta só, e os dois respondem 200 com a mesma conta (BR2.4). | teste com 2 goroutines e o banco real |
| NFR4.4 | **Repetição.** O mesmo pedido válido repetido dentro da validade do token dá a mesma conta, sem duplicar nada. A proteção contra replay é o `nonce`, que o app gera a cada login. | teste |
| NFR7.1 | **Quando sai.** A rota vai para produção antes da janela de rollout das lojas e não muda durante a janela (`project.md`, Forbidden). Um defeito na janela é contornado no app, pela atualização forçada 426, ou espera a janela fechar. | data do deploy anotada no plano de lançamento |
| NFR7.2 | **Volta atrás.** A migração só adiciona coluna e índice; voltar à imagem anterior do Cloud Run não exige desfazer a migração, porque o código antigo ignora a coluna. | revisão |
| NFR7.3 | **Disponibilidade.** A meta é a mesma do `runmid-api`, cujo SLO não está escrito hoje [assumption]: 99,5% de respostas não 5xx em 30 dias, sem contar 503 `APPLE_UNAVAILABLE`, que é falha da Apple. | NFR8.2 |
