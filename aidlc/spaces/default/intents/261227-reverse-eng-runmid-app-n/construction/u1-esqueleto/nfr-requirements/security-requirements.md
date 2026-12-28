# Requisitos de segurança — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec), regras R7–R13a e seções 6 e 11; `inception/requirements-analysis/requirements.md` (requirements), NFR2, NFR3, NFR8 e as restrições C-T1 e C-T3; `inception/contract-design/contract-summary.md` (contract-summary), contrato 5 e a política de erros; `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` (technology-stack), para o modelo de sessão da web que o app espelha; respostas Q3–Q4, Q9 e Q10 de `nfr-requirements-questions.md`.

A U1 é dona da sessão, dos clientes HTTP e do primeiro retorno de login. As unidades de tela herdam estes requisitos sem repeti-los.

## Modelo de ameaças da U1

| Ativo | Ameaça | Requisito |
|---|---|---|
| Access e refresh token | Vazamento por log, Sentry, URL ou backup do aparelho | NFR2.1, NFR2.2 |
| Retorno `runmind://oauth/callback` | Outro app registra o esquema e recebe os tokens (sem `state`, risco aceito no contrato 5) | NFR2.5 |
| Tráfego com os serviços | Interceptação em rede aberta | NFR2.3 |
| Identidade do corredor nos relatórios de erro | Exposição de dado pessoal (LGPD) | NFR8.1 |
| Segredos de configuração | `client_secret` ou chave privada dentro do binário | NFR2.4 |

## Requisitos

| ID | Requisito | Verificação |
|---|---|---|
| NFR2.1 | Access token, refresh token e username ficam só no armazenamento seguro do aparelho (Keychain no iOS, Keystore no Android), nas chaves `runmind_access_token`, `runmind_refresh_token` e `runmind_username`, com acesso só depois do primeiro desbloqueio e sem ir para o backup do aparelho. Nada disso fica em `shared_preferences` ou arquivo comum. | Teste de unidade do repositório da sessão contra um dublê do armazenamento; inspeção manual de `shared_preferences` num aparelho |
| NFR2.2 | Tokens, a URL de retorno e seus parâmetros, e o texto das mensagens do chat nunca vão para log, Sentry ou analytics. O cliente HTTP não registra cabeçalho `Authorization` nem corpo de resposta de auth. | Teste que captura os eventos enviados ao Sentry e o log num fluxo de login e falha nenhum contém o token de teste |
| NFR2.3 | Toda chamada usa HTTPS com a confiança de certificados do sistema e tem tempo limite (30 s; 120 s no envio do chat). Não há fixação de certificado nem detecção de root/jailbreak [Q3]: risco aceito para a v1. | Configuração dos clientes coberta por teste; URLs de todos os sabores começam com `https://` |
| NFR2.4 | O código e o binário não carregam `client_secret` nem chave privada. URLs e o DSN do Sentry entram por configuração de build (`--dart-define-from-file`), por sabor, fora do controle de versão quando forem sensíveis. | Busca por segredo no APK/IPA, feita na U14; revisão do plano de código da U1 |
| NFR2.5 | O fluxo pendente do login (provedor, propósito, `startedAt`, `expiresAt`) fica no armazenamento seguro, nunca com token, e é apagado ao aceitar o retorno, ao cancelar ou depois de 5 minutos. O retorno do Google só é aceito com fluxo pendente válido, parâmetros completos, JWT legível com `exp` futuro e username igual ao do JWT (functional-spec, R7 e R7a). | Testes de casamento do retorno: aceito, sem fluxo, expirado, JWT ilegível, parâmetro faltando, username diferente, arranque a frio |
| NFR2.6 | A sessão encerrada (recusa do refresh, segundo 401, sair, conta excluída) apaga os três valores do armazenamento seguro e cancela as chamadas em curso antes de mostrar a L1. | Teste da máquina de estados da sessão |
| NFR8.1 | Relatórios ao Sentry levam versão, build, sabor e modelo do aparelho, e só o `sub` do JWT como identificador do corredor. Nome, e-mail e username nunca vão. A coleta é só de crashes e erros não tratados [Q4]; sem DSN configurado, o envio fica desligado. | Teste do filtro de eventos antes do envio |

## Fora da U1

- **NFR3 (dados de Saúde):** não se aplica. Saúde saiu da v1 (ADR-007), e a U1 não lê nenhum dado de Saúde.
- **Reautenticação (`REAUTH_REQUIRED`):** a U1 só tipa o erro; o fluxo é da U2.
- **Busca de segredo no binário antes do envio:** U14.

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| Retorno do Google sem `state` | O backend não pode mudar (C-T1); o fluxo pendente de 5 minutos reduz a janela | Quando o backend puder mandar `state` no login do Google |
| Sem fixação de certificado | Simplicidade e rotação de certificados do Cloud Run sem republicar o app [Q3] | Se houver exigência regulatória ou incidente |
| Sem detecção de root/jailbreak | Os tokens já ficam no armazenamento seguro; o app não guarda dado sensível de Saúde na v1 [Q3] | Quando Saúde voltar ao app |
