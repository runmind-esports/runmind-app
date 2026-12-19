# Unit Dependency DAG — Portal do Treinador (RunMind)

## Prose DAG

- `u1-classification` depende de nada entre as novas Units (lê/escreve diretamente; resolve
  `Grupo` via chamada a `u2-group-management` em runtime, não em build/test).
- `u2-group-management` depende de nada entre as novas Units.
- `u3-clinical-triage` depende de nada entre as novas Units.
- `u4-exceptions-queue` depende de `u1-classification`, `u2-group-management` e
  `u3-clinical-triage` — lê o estado de pendências de cada uma delas.
- `u5-portal-trainer-ui` depende de `u1-classification`, `u2-group-management`,
  `u3-clinical-triage` e `u4-exceptions-queue` — integra com as 4 APIs de backend.

## Integration Points

- `u1-classification` ↔ `u2-group-management`: chamada síncrona para resolver/atribuir `Grupo`.
- `u4-exceptions-queue` ↔ `{u1, u2, u3}`: consultas síncronas de leitura (sem evento/fila).
- `u5-portal-trainer-ui` ↔ `{u1, u2, u3, u4}`: chamadas REST via `portalApiClient` (padrão
  já estabelecido em `coachingApi.ts`).

## Parallel Development Opportunities

- `u1-classification`, `u2-group-management` e `u3-clinical-triage` não dependem umas das
  outras — podem ser construídas em paralelo, cada uma em sua própria cópia do projeto.
- `u4-exceptions-queue` só pode iniciar depois que pelo menos uma interface estável de U1/U2/U3
  exista (contratos definidos em Contract Design, não aqui).
- `u5-portal-trainer-ui` é a Unit com mais dependências; Delivery Planning decide a ordem
  econômica de construção (este artefato só descreve a topologia).

## Walking Skeleton

A prática afirmada do time exige que cada capacidade nova comece por uma fatia mínima
fim-a-fim (`project.md` — Mandated). Esta Unit DAG permite isso: qualquer Unit sem
dependências (`u1`, `u2` ou `u3`) pode ser a primeira fatia integrada, construída fim-a-fim
(backend + UI mínima) antes das demais. A escolha de qual Unit começa primeiro é uma decisão
econômica de Delivery Planning, não desta etapa.

## Edge Block

```yaml
units:
  - name: u1-classification
    kind: service
    repos: [runmid-api/internal/classification]
    depends_on: []
  - name: u2-group-management
    kind: service
    repos: [runmid-api/internal/groupmanagement]
    depends_on: []
  - name: u3-clinical-triage
    kind: service
    repos: [runmid-api/internal/clinicaltriage]
    depends_on: []
  - name: u4-exceptions-queue
    kind: service
    repos: [runmid-api/internal/exceptionsqueue]
    depends_on: [u1-classification, u2-group-management, u3-clinical-triage]
  - name: u5-portal-trainer-ui
    kind: ui
    repos: [runmid-app/src/features/portal-trainer]
    depends_on: [u1-classification, u2-group-management, u3-clinical-triage, u4-exceptions-queue]
```

## Assumptions & Open Questions

None.
