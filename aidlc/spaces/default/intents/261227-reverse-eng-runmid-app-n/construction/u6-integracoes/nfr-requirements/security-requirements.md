# Requisitos de segurança — U6 u6-integracoes

Fontes:
- `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec): endpoints usados, Fluxos 1 a 4 e casos de borda; `frontend-components.md`;
- `inception/requirements-analysis/requirements.md` (requirements): NFR2, NFR3, NFR7 e NFR8, e as restrições C-T1;
- `inception/contract-design/contract-summary.md` (contract-summary): contratos 4, 5, 6 e 8;
- `inception/domain-design/decisions.md`: ADR-003 e ADR-007, citadas pela functional-spec;
- `construction/u1-esqueleto/nfr-requirements/security-requirements.md`: sessão, armazenamento seguro, HTTPS e o filtro do Sentry, que a U6 herda sem repetir;
- `construction/u2-login/nfr-requirements/security-requirements.md`: `state`, PKCE e links `https`, que a U6 reaproveita;
- o `runmind-app-flutter` atual: `ErrorReporter` com filtro por lista de permissão, conferido em 27/dez/2026.

## Ameaças consideradas

| Ativo | Ameaça | Requisito |
|---|---|---|
| Conexão com Strava ou Garmin | Retorno forjado ligando a conta do corredor à conta de outra pessoa no provedor | NFR2.1, NFR2.2 |
| `code` do Garmin | Código interceptado e trocado por outro app | NFR2.1 |
| Tokens dos provedores | Ficarem no aparelho | NFR2.4 |
| Estado das integrações | Passar de uma conta para outra no mesmo aparelho | NFR2.5 |
| `code`, `state`, `verifier` | Vazamento por log ou Sentry | NFR2.6 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.1 | **`state` e PKCE.** A conexão usa a mesma montagem de URL do login (U2): `state` de 32 bytes de `Random.secure()` no Strava e no Garmin, e PKCE `S256` com `verifier` de 32 bytes no Garmin. O `verifier` fica só no armazenamento seguro, com o fluxo pendente, e é apagado em qualquer fim. | testes de unidade do `ProviderAuth` reaproveitando os vetores da U2 |
| NFR2.2 | **Retorno do propósito certo.** A U6 só recebe retornos de fluxos `connect`, do mesmo provedor, dentro dos 5 min e com `state` idêntico. Um retorno de `login` nunca é usado para conectar, e um de `connect` nunca faz login. | testes de casamento: `login` em vez de `connect`, outro provedor, expirado, `state` diferente |
| NFR2.3 | **Navegador do sistema.** A autorização abre no navegador do sistema, nunca numa WebView (AC8.1.1). | revisão do código; teste que confere o tipo de abertura |
| NFR2.4 | **Tokens dos provedores ficam no servidor.** O app só manda o `code` (e o `verifier` no Garmin) e só lê `connected`. `athleteId`, `garminUserId` e `expiresAt` da resposta de status são ignorados: não são guardados, mostrados nem registrados. | teste do `IntegrationsApi` que confere o modelo lido |
| NFR2.5 | **Estado por sessão.** O `IntegrationStatus` vive só em memória e é limpo no fim da sessão (`ended`). Outra conta no mesmo aparelho começa sem nenhum estado da anterior. | teste com `ended` seguido de nova sessão |
| NFR2.6 | **Nada sensível nos relatos.** `code`, `state`, `verifier` e a URL de retorno nunca vão para log ou Sentry; o filtro do `ErrorReporter` estendido na U2 cobre os retornos de `connect`. | teste que captura eventos numa conexão com falha em cada etapa e procura os valores de teste |
| NFR2.7 | **Desconectar só com confirmação.** O `DELETE` só sai depois do [ Desconectar ] do `ConfirmDialog`. | teste de widget |

## Dados de Saúde

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.1 | A aba não tem cartão de Saúde nem de Google Health, e a U6 não pede permissão de Saúde nenhuma (ADR-007). | teste de widget "nenhum cartão de Saúde"; revisão das permissões do binário na U14 |

## Relatórios de erro e rollout

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.1 | Cada Falhou manda ao `ErrorReporter` um evento só, com o provedor, a ação (`status`, `connect` ou `disconnect`) e a classe do erro (variante de `ApiError`, `cancelled`, `expired`, `rejected`, `statusMismatch`). Mais nada vai junto. | teste do filtro de eventos |
| NFR7.1 | Os eventos de `connect` do Strava dão, por degrau do rollout, a contagem de falhas de reconexão do Strava no Sentry. Junto com as trocas bem-sucedidas em `/strava/token` nos logs do backend, eles formam o "sucesso de reconexão do Strava" de NFR7 [assumption: a conta exata é fechada na fase de Operação]. | consulta no Sentry por provedor e versão, feita na rodada em aparelho |

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| Sem fixação de certificado | mesma decisão da U1 | junto com a U1 |
| Mensagem genérica quando a conta Strava já é de outro usuário | o backend não muda (C-T1) e não manda um código próprio | quando o backend puder mandar o motivo |
