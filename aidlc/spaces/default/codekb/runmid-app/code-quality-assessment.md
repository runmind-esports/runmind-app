# Avaliação de Qualidade de Código — runmid-app

## Cobertura de Testes

- **Nenhum teste automatizado existe no repositório**: zero arquivos `*.test.*`/`*.spec.*`, nenhum framework de teste no `package.json`, nenhum arquivo de configuração de teste na raiz (sem `jest.config.*`, `vitest.config.*`, `playwright.config.*`).
- **Coverage config**: ausente.
- Isso é especialmente relevante para esta intent: qualquer código novo em `portal-coaching` (classificação, planos, segurança, exceções) entrará num módulo sem nenhum teste de referência para seguir como padrão — a primeira suíte de testes do domínio `portal-coaching` provavelmente nascerá junto com esta feature.

## Linting

- **ESLint 8** com `eslint-config-next/core-web-vitals` (`.eslintrc.json` — configuração mínima de uma linha, sem regras customizadas adicionais).
- Executado como etapa obrigatória do pipeline GitHub Actions (`npm run lint` antes de build/deploy) — mas **não** executado pelo pipeline `cloudbuild.yaml`/`scripts/deploy.sh` (deploy manual local pula lint).
- Nenhum `eslint-disable` encontrado nos arquivos lidos em profundidade (portal-*, apiClient, chat services) — sugere que o código dessas áreas está limpo quanto a regras padrão. CLAUDE.md menciona um `eslint-disable-next-line` ocasional para `react-hooks/exhaustive-deps`, confirmado em `TrainerPortal` não é usado, mas é um padrão comum nos guards de página do portal (`PortalAdminLayout`, `PortalTrainerPage`, `PortalIndexPage` — todos usam esse disable para rodar o guard apenas no mount).

## CI/CD

- **Dois pipelines de deploy coexistentes e divergentes**:
  - `.github/workflows/deploy.yml` (GitHub Actions) — gatilho em push para `main` (exceto mudanças em `.planning/**`, `*.md`, `.claude/**`); roda lint, builda imagem Docker com 6 build-args (incluindo `NEXT_PUBLIC_BACKOFFICE_API_URL`), publica em GCR, faz deploy via action oficial.
  - `cloudbuild.yaml` + `scripts/deploy.sh prod` — build/push/deploy manual, **sem etapa de lint**, com apenas 4 build-args (**falta** `NEXT_PUBLIC_BACKOFFICE_API_URL` e usa client ID da Strava diferente do script `deploy.sh`, que tem outro valor ainda — ver inconsistência abaixo).
  - **Inconsistência de `NEXT_PUBLIC_STRAVA_CLIENT_ID`**: `cloudbuild.yaml` usa `263776`; `scripts/deploy.sh` usa `165299` — os dois arquivos de configuração de deploy manual discordam entre si sobre qual client ID Strava é o de produção. Isso é um risco de configuração ativo, não apenas um achado teórico.
  - Nenhum ambiente de staging/homologação é visível nos pipelines — ambos fazem deploy direto ao serviço `runmind-app` de produção no Cloud Run.
- Build Docker multi-stage razoavelmente bem comentado (explica por que `.env.production` é a fonte de verdade e não `ARG`/`ENV` — ver comentário no topo do `Dockerfile`).

## Documentação

- `README.md`: mínimo (254 bytes).
- `CLAUDE.md` (raiz): extenso e geralmente bem escrito, mas **desatualizado em pontos relevantes a esta intent**:
  - Lista `auth`, `chat`, `strava`, `settings` como os módulos de `src/features/`, omitindo 13 dos 17 módulos reais, incluindo todo o domínio `portal-*`.
  - Descreve a landing page (`/`) como "Big Numbers via `runmidApiClient` existente" — `src/app/page.tsx` atual não contém nenhuma chamada de API.
  - Não menciona `portalApiClient`/`portalTokenStorage` na tabela de clientes Axios (só lista 4 dos 6 clientes reais).
- Comentários JSDoc raros e concentrados (ex.: `stravaApi.ts` conforme citado no CLAUDE.md, `accountApi.ts` com nota de débito técnico bem documentada).
- Nenhuma documentação de API formal (sem OpenAPI/Swagger deste frontend — fazem sentido já que não expõe endpoints; há um `docs/google-health-api-openapi.json` para a API de terceiros consumida, não para este app).

## Débitos Técnicos (consolidado)

| # | Achado | Severidade | Evidência |
|---|---|---|---|
| 1 | `DELETE /api/v1/users/me` chamado pelo frontend não existe no backend ainda | Alta (funcional) | Comentário explícito em `accountApi.ts` |
| 2 | Pipelines de deploy divergentes (build-args e client ID Strava diferentes) | Alta (operacional) | `cloudbuild.yaml` vs `deploy.yml` vs `scripts/deploy.sh` |
| 3 | `CLAUDE.md` desatualizado (módulos de feature, clientes Axios, landing page) | Média (onboarding/manutenção) | Comparação direta com `src/` |
| 4 | Navegação do portal sem entrada para `/portal/trainer` | Média (UX, relevante à intent) | `PortalSidebar.tsx` |
| 5 | Zero testes automatizados em toda a base | Alta (qualidade/regressão) | Busca exaustiva por `*.test.*`/`*.spec.*` |
| 6 | Duplicação de `decodeJwtPayload`/`isTokenExpired` entre `auth` e `portal-auth` | Baixa (manutenibilidade) | `authApi.ts` vs `portalAuthApi.ts` |
| 7 | Duplicação de `errorMessage()` helper em 3+ hooks | Baixa (manutenibilidade) | `useCoaching.ts`, `usePortalAccountsAdmin.ts`, `usePromoCodesAdmin.ts` |
| 8 | Nomenclatura inconsistente (`promoCode` camelCase vs `portal-promo-codes`/`portal-accounts` kebab-case) | Baixa (convenção) | Nomes de diretório em `src/features/` |
| 9 | Sem ambiente de staging nos pipelines de deploy | Média (processo de release) | `cloudbuild.yaml`, `deploy.yml` |

## Pontos Fortes

- Convenção de feature-module com barrel `index.ts` é consistente e bem seguida nos 17 módulos.
- Padrão de tratamento de erro em português, com fallback amigável, é consistente nas features mais recentes (React Query based).
- Separação de identidade consumidor/portal é bem pensada e documentada em comentário no próprio código (`apiClient.ts`).
- `portal-coaching` (base mais relevante à intent) é um módulo limpo, sem código morto aparente, com tipos bem definidos e mutações corretamente invalidando cache.
