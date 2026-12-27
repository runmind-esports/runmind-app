# Build Instructions — Portal do Treinador (RunMind)

Dois repositórios, sem infraestrutura nova (ambos reaproveitam a mesma composição/deploy
existente).

## Backend — `runmid-api` (Go/Gin)

### Dependências
Nenhuma dependência nova foi adicionada — os 4 pacotes novos (`classification`,
`groupmanagement`, `clinicaltriage`, `exceptionsqueue`) usam apenas a stdlib e os módulos já
presentes em `go.mod` (`gin`, `database/sql`, driver Postgres).

```bash
cd runmid-api
go mod download   # já satisfeito; nenhuma dependência nova
```

### Ambiente
Nenhuma variável de ambiente nova é obrigatória para o build/testes unitários. Em produção,
os cortes de classificação e a fórmula de zonas podem ser ajustados via (opcionais, com
defaults embutidos em `internal/classification/adapters/config.go`):

```
CLASSIFICATION_CUTOFF_INICIO_SECONDS
CLASSIFICATION_CUTOFF_ESTRUTURADO_SECONDS
CLASSIFICATION_ZONE_Z1_PCT ... CLASSIFICATION_ZONE_Z5_PCT
```

Valores reais ainda pendentes do Joelson (ver Open Items em `code-summary.md`); os defaults
documentados no próprio arquivo de config bastam para build, testes e primeiro deploy.

### Build

```bash
cd runmid-api
go build ./...
go vet ./...
```

### Troubleshooting
- Erro de import cycle entre os 4 pacotes novos: não deveria ocorrer — cada dependência
  cross-component é uma interface estreita no `ports` do consumidor, satisfeita
  estruturalmente pelo repositório Postgres do produtor (ver `code-summary.md` → "Key
  implementation decisions"). Um import cycle indica um import direto indevido entre pacotes.
- `go build` falhando por módulo não encontrado: rodar `go mod tidy` a partir da raiz do
  `runmid-api` (não deveria ser necessário, nenhuma dependência nova foi introduzida).

## Frontend — `runmid-app` (Next.js 14)

### Dependências
Nenhuma dependência nova. O módulo `portal-trainer` reaproveita `@tanstack/react-query`,
`axios`, Tailwind/Radix/CVA já presentes.

```bash
npm install   # já satisfeito; nenhuma dependência nova
```

### Ambiente
Nenhuma variável de ambiente nova. As 4 rotas novas (`/portal/trainer`,
`/portal/trainer/groups/[id]`, `/portal/trainer/exceptions`, `/portal/trainer/triage`) usam o
`portalApiClient` já configurado via `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_RUNMID_API_URL`.

### Build

```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Troubleshooting
- Avisos de `@next/next/no-img-element` no lint/build: pré-existentes, em arquivos que esta
  feature não toca (`auth/google/callback`, `auth/strava/callback`, `app/page.tsx`,
  `AuthLayout.tsx`, `WelcomeStep.tsx`, `TrainingHeader.tsx`). Nenhum arquivo novo desta feature
  gera esse aviso.
- Rota `/portal/trainer/groups/[id]` aparece como dinâmica (ƒ) no output do build — esperado,
  é uma rota parametrizada por `id` do grupo.
