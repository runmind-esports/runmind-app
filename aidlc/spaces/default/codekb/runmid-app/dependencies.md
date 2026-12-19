# Dependências — runmid-app

## Dependências Externas (de produção)

Ver `technology-stack.md` para a lista completa com versões e propósito. Resumo por categoria:

- **HTTP/Dados**: `axios`, `@tanstack/react-query`
- **Formulários/Validação**: `react-hook-form`, `@hookform/resolvers`, `zod`
- **UI/Estilo**: `tailwindcss`, `autoprefixer`, `@radix-ui/react-avatar`, `@radix-ui/react-scroll-area`, `@radix-ui/react-slot`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`
- **Funcionalidade específica**: `qrcode.react` (QR code WhatsApp)
- **Framework**: `next`, `react`, `react-dom`

## Dependências Externas (desenvolvimento)

`typescript`, `eslint`, `eslint-config-next`, `postcss`, `@types/node`, `@types/react`, `@types/react-dom`.

## Dependências de Infraestrutura/Backend (fora deste repositório)

Nenhuma destas é um pacote npm — são serviços HTTP externos ao repositório, todos em outros repositórios/deploys:

| Serviço | Papel | Consumido por |
|---|---|---|
| `runmid-api` (Go) | Atividades, Strava, perfil, conta, WhatsApp, Google Health, assinatura, **portal admin/trainer** | `runmidApiClient`, `portalApiClient` |
| `cara-cracha` | Autenticação/refresh de token do consumidor | `authApiClient` |
| `chat-agent` | Chat com IA, mana | `chatApiClient` |
| serviço de backoffice (não nomeado no código) | Analytics de mana | `backofficeApiClient` |
| **Strava API v3** (strava.com) | Dados de atividade (externo à organização) | `stravaActivitiesApi.ts` via `fetch` direto |

## Dependências Internas Cross-Package

Não há pacotes internos npm (sem workspaces/monorepo de pacotes) — a "dependência interna" relevante é entre **módulos de feature** dentro do mesmo `src/features/`:

```mermaid
flowchart LR
    training --> strava
    useUserProfile["shared/hooks/useUserProfile"] --> auth
    useUserProfile --> strava
    useUserProfile --> subscription
    settings -.->|"compõe"| strava
    settings -.->|"compõe"| google-health
    settings -.->|"compõe"| whatsapp_device["whatsapp-device"]
    settings -.->|"compõe"| subscription
    portal_coaching["portal-coaching"] -.->|"athletes.profileSlug referencia"| nenhuma["(nenhuma dependência de import — apenas contrato de dados no backend)"]
```

- `features/training` importa diretamente de `features/strava` (`stravaActivitiesApi`, hooks) — dependência direta de import, não apenas via tipo.
- `shared/hooks/useUserProfile.ts` importa de `features/auth`, `features/strava`, `features/subscription` — um hook compartilhado que agrega três domínios (violação leve do isolamento por feature, mas documentada/intencional).
- `features/portal-auth` é importado por `features/portal-coaching` apenas indiretamente (via páginas em `src/app/portal/`), não há import direto feature-a-feature entre os módulos `portal-*` — cada um é consumido isoladamente pelas páginas.
- Nenhuma dependência circular foi identificada nos módulos analisados em profundidade.

## Ausência de Circularidade Conhecida

Nenhuma referência circular entre arquivos foi detectada nas áreas analisadas em profundidade (`portal-*`, `shared/lib/apiClient.ts`, `chat`, `strava`, `training`). Uma varredura de import circular completa (ferramenta automatizada) não foi executada — esta avaliação é baseada em leitura manual dos barrels e grep de `import`.
