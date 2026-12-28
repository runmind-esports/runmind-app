# Perguntas do Design Funcional — U3 u3-api-apple

Contexto: o contrato 1 (`contract-summary.md`) já fixa o pedido, a resposta e os erros de `POST /api/v1/auth/apple`. O que falta decidir é como o `runmid-api` liga a identidade da Apple a uma conta do RunMind. Nada nas etapas anteriores responde a isso. No código atual:
- o Google guarda o ID dele numa coluna `google_user_id` da tabela de usuários e, se não acha, procura uma conta pelo e-mail;
- o Garmin não tem e-mail, guarda o ID na tabela de tokens dele e sempre cria conta nova.

## Q1. [Arquitetura] Onde guardar o identificador da Apple (`sub` do identityToken)

É o que permite achar a mesma conta no próximo login. É uma mudança no banco compartilhado do `runmid-api`.

A. Uma coluna nova `apple_user_id` (única, pode ficar vazia) na tabela de usuários, como já existe `google_user_id` (Recommended: segue o padrão do Google e é uma busca só)
B. Uma tabela própria `apple_identities` (`user_id`, `apple_user_id`, datas), como o Garmin faz com a tabela de tokens dele
X. Other (please specify)

[Answer]: A

## Q2. [Produto] Quando o e-mail da Apple já pertence a uma conta do RunMind

Exemplo: o corredor entrou antes com o Google usando o mesmo e-mail e agora entra com a Apple no iPhone. A Apple pode entregar o e-mail real ou um e-mail de retransmissão privada (`...@privaterelay.appleid.com`).

A. Junta na conta existente quando a Apple marca o e-mail como verificado (`email_verified`), como o Google já faz. E-mail de retransmissão privada nunca junta e cria conta nova (Recommended: o corredor não fica com duas contas e o histórico continua num lugar só)
B. Nunca junta: se o `sub` da Apple é novo, sempre cria uma conta nova, como o Garmin
X. Other (please specify)

[Answer]: A

## Q3. [Arquitetura] Revogar o acesso da Apple quando o corredor excluir a conta

A App Store exige que, na exclusão da conta (feita pela U13), o app revogue o token da Apple. Para revogar é preciso um token da Apple, obtido a partir de um `authorizationCode`.

A. A U3 não guarda nada da Apple além do `sub`. Na exclusão, a U13 já pede um login novo (reautenticação), e esse login com a Apple traz um `authorizationCode` novo, usado na hora para revogar (Recommended: nenhum segredo novo guardado no banco)
B. A U3 troca o `authorizationCode` do login pelo refresh token da Apple e guarda esse token cifrado no banco, para a U13 revogar depois sem pedir login de novo
X. Other (please specify)

[Answer]: A
