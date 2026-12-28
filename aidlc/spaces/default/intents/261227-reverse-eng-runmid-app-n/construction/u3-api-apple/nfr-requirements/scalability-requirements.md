# Requisitos de escala — U3 u3-api-apple

Fontes: `requirements.md` e `functional-spec.md`.

## Carga esperada [assumption]

- **Quem usa:** só quem entra pelo iOS com a Apple.
- **Quanto, no pico do lançamento (04/01/2027):** algumas dezenas de logins por minuto.
- **Por que é pouco:** o login acontece uma vez a cada 7 dias por aparelho, por causa do refresh.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.6 | A rota aguenta 20 logins por segundo numa instância do Cloud Run sem passar o p95 de NFR9.1. Isso é cerca de 50 vezes o pico esperado. | teste de carga local com servidor de chaves falso |
| NFR9.7 | O cache de chaves é por instância e não precisa de armazenamento compartilhado: cada instância busca as próprias chaves, e isso basta com poucas instâncias. | revisão |
| NFR9.8 | O `apple_user_id` tem índice único, que também segura a corrida de BR2.4. A tabela `users` só ganha uma coluna opcional, sem cópia de dados. | revisão da migração |
| NFR9.9 | A migração roda sem travar `users` por mais de 1 s: `ADD COLUMN` sem valor padrão e o índice com `CREATE UNIQUE INDEX CONCURRENTLY`. | rodar a migração numa cópia do banco |
