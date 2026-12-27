# Avaliação de Qualidade de Código — runmid-app

## Resumo

| Critério | Nota | Evidência |
|---|---|---|
| Clareza de nomes | boa | convenções do `CLAUDE.md` seguidas nos 27 módulos; tipos de domínio em pt-BR coerentes |
| Tamanho de funções/arquivos | razoável | maioria < 250 linhas; `TrainerPortal.tsx` (440) e `PlansSection.tsx` (431) concentram muita coisa |
| Tratamento de erros | razoável | try/catch nos hooks com mensagens pt-BR e `console.error`; sem error boundary global; `chatApiClient` não trata 401 |
| Presença de testes | ruim | zero testes |
| Duplicação | razoável | interceptor de refresh copiado entre `apiClient` e `runmidApiClient`; lógica de callback repetida nas três páginas `auth/*/callback` |
| Código morto | razoável | `apiClient` e `backofficeApiClient` sem uso; `CLAUDE.md` cita rotas que não existem (`/signup`, `/forgot-password`, `/connect-apps`) |

## Testes
- Nenhum arquivo `*.test.*`/`*.spec.*`, nenhum framework, nenhum script `test`, nenhuma config de cobertura.
- Postura do time (memória `team.md`): test-after, com revisão manual e UAT por fase como gate principal; itens de UAT ficam em `.planning/phases/*`.

## Lint e formatação
- ESLint `next/core-web-vitals` (`.eslintrc.json`), sem regras próprias; 16 `eslint-disable` em `src/` (principalmente `react-hooks/exhaustive-deps`).
- Sem Prettier. 3 ocorrências de `any` em `src/`. Nenhum `TODO`/`FIXME`.

## CI/CD
- `.github/workflows/deploy.yml`: push em `main` (ignora `.planning/**`, `*.md`, `.claude/**`) → `npm ci` → `npm run lint` → build Docker → push GCR → `deploy-cloudrun@v2`. Lint é o único gate; não há build de tipo separado nem testes.
- `cloudbuild.yaml` + `scripts/deploy.sh prod`: caminho manual sem lint.
- Sem staging, sem rollback documentado; deploy direto em produção.

## Documentação
- `README.md` e `CLAUDE.md` presentes; `CLAUDE.md` está parcialmente desatualizado (rotas de auth, ausência dos módulos novos).
- Comentários de "por quê" de boa qualidade em pontos delicados (`apiClient.ts`, `next.config.js`, `Dockerfile`, callbacks OAuth, `frontendHost.ts`).
- `.planning/` e `Product-Definition/` guardam decisões e verificações por fase.

## Segurança
- **Tokens na URL**: o callback Google recebe `accessToken`/`refreshToken` na query string (`app/auth/google/callback/page.tsx`), o que os expõe ao histórico e a logs.
- **Tokens no `localStorage`**: acessíveis a qualquer script da página.
- **HTML no chat**: `dangerouslySetInnerHTML` em `MessageBubble.tsx`, com `escapeHtml` e allowlist de URLs/miniaturas do YouTube em `useChat.ts`. Também usado em `layout.tsx` (script de tema), `page.tsx` (JSON-LD) e `AuthLayout.tsx`.
- **Perfil sem verificação**: `authApi.getProfile` decodifica o JWT no cliente sem validar assinatura (só para exibição; a autorização é do backend).
- **Portal**: token de 7 dias, sem refresh, separado do token do corredor.
- `.env.production` versionado de propósito, só com valores públicos (comentário no `.gitignore`).

## Dívida técnica (priorizada)
1. Refresh de token quebrado em produção (`/api/auth/refresh` 404, segundo comentário em `apiClient.ts`) — sessões expiram e mandam o usuário para `/login`.
2. Tokens via query string e `localStorage`.
3. Divergência de configuração entre caminhos de deploy (Strava client ID e regiões; ver `dependencies.md`).
4. Ausência total de testes automatizados.
5. Renderização de HTML cru no chat.
6. Clientes HTTP sem uso e `CLAUDE.md` desatualizado.
7. Trabalho não commitado no momento da varredura: `integration-alert/` (novo), `chat/components/Chat.tsx`, `portal-trainer/*`, `globals.css`, `tailwind.config.ts`.

## Implicações para a reescrita Flutter
- Não há lógica nativa a portar; o contrato a reproduzir são os endpoints de `api-documentation.md` e os fluxos de `architecture.md`.
- Sessão precisa de desenho novo (armazenamento seguro, deep links de OAuth em vez de query string em página web, refresh funcionando).
- Blocos do chat (`paragraph`, `list`, `video`) devem virar widgets, não HTML.
- `/training` existe no web mas fica fora do menu lateral; a navegação de referência é chat + menu lateral (Chat, Plano de treino, Eventos, Configurações).
