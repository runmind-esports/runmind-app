# Stack Tecnológico — runmid-app

## Linguagens

- **TypeScript 5.x** — todo o código de aplicação (`src/**/*.ts`, `src/**/*.tsx`), modo `strict` habilitado
- **JavaScript** — arquivos de configuração (`next.config.js`, `postcss.config.js`)

## Runtime

- **Node.js 20** (Alpine), conforme `Dockerfile` (`node:20-alpine` para build e runtime)
- **npm** como gerenciador de pacotes (lockfile `package-lock.json` presente e versionado)

## Framework Principal

- **Next.js 14.2.21** — App Router, `output: 'standalone'` (otimizado para Docker)
- **React 18** / **React DOM 18**
- Compilador: SWC (built-in do Next.js)

## Bibliotecas de Produção

| Biblioteca | Versão | Propósito |
|---|---|---|
| `axios` | ^1.13.6 | Cliente HTTP para todos os 6 clientes internos |
| `@tanstack/react-query` | ^5.90.21 | Estado de servidor, cache, mutações (padrão predominante nas features mais recentes) |
| `react-hook-form` | ^7.71.2 | Gerenciamento de formulários |
| `@hookform/resolvers` | ^5.2.2 | Resolvers de validação baseados em schema |
| `zod` | ^4.3.6 | Validação de schema |
| `tailwindcss` | ^3.4.1 | Framework CSS utility-first |
| `autoprefixer` | ^10.4.27 | Prefixos CSS |
| `@radix-ui/react-avatar` | ^1.0.4 | Primitivo acessível de avatar |
| `@radix-ui/react-scroll-area` | ^1.0.5 | Primitivo acessível de scroll |
| `@radix-ui/react-slot` | ^1.0.2 | Composição polimórfica |
| `lucide-react` | ^0.312.0 | Ícones |
| `class-variance-authority` | ^0.7.0 | Variantes de componente estilizado |
| `clsx` | ^2.1.0 | Composição condicional de classes |
| `tailwind-merge` | ^2.2.0 | Deduplicação de classes Tailwind |
| `qrcode.react` | ^4.2.0 | Geração de QR code (fluxo de vínculo WhatsApp) |

## Ferramentas de Desenvolvimento

| Ferramenta | Versão | Propósito |
|---|---|---|
| `typescript` | ^5 | Checagem de tipos (`tsconfig.json`, `noEmit`, `strict`) |
| `eslint` | ^8 | Linting |
| `eslint-config-next` | 14.2.21 | Regras `core-web-vitals` |
| `postcss` | ^8 | Processamento CSS |
| `@types/node`, `@types/react`, `@types/react-dom` | ^20/^18 | Definições de tipo |

## Configuração

- **Target**: ES2022, `moduleResolution: bundler`
- **Strict mode**: habilitado
- **Path alias**: `@/*` → `./src/*`
- **Dark mode**: baseado em classe (`darkMode: 'class'` no Tailwind); `html` root força `className="dark"` fixo em `layout.tsx` (não há atualmente toggle dinâmico de SSR, só client-side via `useTheme`)
- **Fontes**: Manrope (sans), Inter (body), Poppins (display)
- **Imagens**: `unoptimized: true` (sem otimizador de imagem do Next.js — compatível com export estático/Cloud Run sem CDN de imagem)
- **SVG**: `dangerouslyAllowSVG: false`

## Plataforma de Execução/Deploy

- **Node.js 20+** requerido
- **Google Cloud Run** (região `us-central1`), container Docker multi-stage (`node:20-alpine` builder + runner)
- **Google Cloud Build** (`cloudbuild.yaml`) e **GitHub Actions** (`.github/workflows/deploy.yml`) — dois pipelines paralelos, ver `code-quality-assessment.md`
- **Google Artifact Registry** para armazenamento de imagens de container

## Variáveis de Ambiente (`NEXT_PUBLIC_*`)

| Variável | Propósito |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base da API genérica |
| `NEXT_PUBLIC_AUTH_API_URL` | Serviço de autenticação (cara-cracha) |
| `NEXT_PUBLIC_RUNMID_API_URL` | Backend runmid-api (atividades, Strava, portal) |
| `NEXT_PUBLIC_CHAT_API_URL` | Serviço de chat/agente de IA |
| `NEXT_PUBLIC_BACKOFFICE_API_URL` | Serviço de analytics de backoffice |
| `NEXT_PUBLIC_STRAVA_CLIENT_ID` | Client ID OAuth da Strava |

Resolvidas em tempo de build via `.env.production` (ler comentário em `Dockerfile` — abordagem deliberada após um bug anterior de variáveis vazias) ou via `--build-arg` no pipeline de CI/CD.

## Testes

- **Nenhum framework de teste configurado** — sem Jest, Vitest, Playwright, Cypress, Testing Library no `package.json` ou em arquivos de configuração na raiz. Nenhum arquivo `*.test.*`/`*.spec.*` encontrado em todo o repositório.
