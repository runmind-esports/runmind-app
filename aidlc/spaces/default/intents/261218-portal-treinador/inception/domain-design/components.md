# Component Catalogue — Portal do Treinador (RunMind)

## Part A — Machine-Readable Catalogue

```yaml
components:
  - name: ClassificationComponent
    summary: Classifica automaticamente um corredor em 1 de 12 grupos de largada
    behaviour: >
      Recebe anamnese esportiva + resultado do teste de 3km; aplica cortes de tempo
      e fórmula de zonas (configuráveis, não hardcoded) para determinar o grupo.
      Quando não consegue classificar, sinaliza falha para fallback manual.
    responsibilities:
      - Processar anamnese + teste de 3km
      - Aplicar regras de corte/zona configuráveis
      - Registrar classificação (automática ou falha) por corredor
    depends_on:
      - component: GroupManagementComponent
        interaction: resolver o Grupo de destino da classificação
        style: sync
    dependents:
      - component: ExceptionsQueueComponent
        interaction: expõe falhas de classificação como exceções pendentes
    external_dependencies:
      - name: Strava/Garmin API
        kind: third-party-api
        purpose: obter o resultado do teste de 3km
    entities:
      - name: Classification
        identifier: id
        attributes: [corredorId, grupoId, metodo, status, criadoEm]
        references:
          - entity: Grupo
            owned_by: GroupManagementComponent
            relationship: "cada Classification aponta para um Grupo"

  - name: GroupManagementComponent
    summary: Gerencia os 12 grupos de largada fixos e o plano-base de cada um
    behaviour: >
      Mantém os 12 grupos (3 níveis × 4 distâncias) e o plano-base de treino de cada
      um (texto livre por semana). Edição do plano-base é retroativa e imediata para
      todos os corredores já no grupo; sem histórico de versões.
    responsibilities:
      - Manter o catálogo fixo de 12 grupos
      - Manter e publicar o plano-base por grupo
      - Atribuição manual de corredor a grupo (fallback/override)
    depends_on:
      - component: PortalCoachingComponent
        interaction: resolver qual CoachingProfile (perfil de método) se aplica ao nível do Grupo
        style: sync
    dependents:
      - component: ClassificationComponent
        interaction: recebe o resultado da classificação pra associar o corredor
      - component: ExceptionsQueueComponent
        interaction: expõe planos-base pendentes de aprovação
    external_dependencies: []
    entities:
      - name: Grupo
        identifier: id
        attributes: [nivel, distancia, status, planoBase]
        references:
          - entity: CoachingProfile
            owned_by: PortalCoachingComponent
            relationship: "cada Grupo.nivel mapeia fixo para um CoachingProfile.slug (1 perfil por nível, compartilhado pelas 4 distâncias daquele nível)"
      - name: AtribuicaoManual
        identifier: id
        attributes: [corredorId, grupoId, criadoEm]
        references:
          - entity: Grupo
            owned_by: GroupManagementComponent
            relationship: "cada AtribuicaoManual aponta para um Grupo"

  - name: ClinicalTriageComponent
    summary: Triagem de sinais clínicos de segurança reportados por corredores
    behaviour: >
      Registra sinal clínico, laudo/liberação anexado e status (aguardando laudo /
      liberado / restrito). Sem SLA formal de resposta nesta intent.
    responsibilities:
      - Registrar e acompanhar casos de triagem clínica
      - Exibir disclaimer de não responsabilidade clínica
    depends_on: []
    dependents:
      - component: ExceptionsQueueComponent
        interaction: expõe casos abertos como exceções pendentes
    external_dependencies: []
    entities:
      - name: TriageCase
        identifier: id
        attributes: [corredorId, sinal, status, laudoUrl, criadoEm]

  - name: ExceptionsQueueComponent
    summary: Agrega, em tempo real, os casos pendentes dos outros 3 componentes
    behaviour: >
      Componente de leitura/agregação — sem entidade própria. Consulta
      ClassificationComponent (falhas), GroupManagementComponent (planos pendentes)
      e ClinicalTriageComponent (casos abertos) para montar a fila consolidada,
      filtrável por urgência e grupo.
    responsibilities:
      - Agregar pendências em tempo real dos 3 componentes de origem
      - Calcular prioridade/urgência de exibição
    depends_on:
      - component: ClassificationComponent
        interaction: ler falhas de classificação pendentes
        style: sync
      - component: GroupManagementComponent
        interaction: ler planos-base pendentes de aprovação
        style: sync
      - component: ClinicalTriageComponent
        interaction: ler casos de triagem abertos
        style: sync
    dependents: []
    external_dependencies: []
    entities: []

  - name: PortalCoachingComponent
    summary: Editor de perfis de coaching e regras (já existente, sem mudança de dados)
    behaviour: >
      Mantém CoachingProfile/Rule/overrides por atleta, como já construído. Apenas a
      superfície de UI muda (passa a viver dentro da tela de Grupo); o modelo de
      dados não muda.
    responsibilities:
      - CRUD de CoachingProfile, Rule, overrides por atleta
    depends_on: []
    dependents:
      - component: GroupManagementComponent
        interaction: resolve o CoachingProfile aplicável ao nível do Grupo
    external_dependencies: []
    entities:
      - name: CoachingProfile
        identifier: id
        attributes: [slug, nome]
      - name: Rule
        identifier: id
        attributes: [profileId, texto, status]
        references:
          - entity: CoachingProfile
            owned_by: PortalCoachingComponent
            relationship: "cada Rule pertence a um CoachingProfile"
```

## Part B — Human-Readable View

### Component Diagram

```mermaid
graph TB
  Classification[ClassificationComponent]
  GroupMgmt[GroupManagementComponent]
  Triage[ClinicalTriageComponent]
  Queue[ExceptionsQueueComponent]
  Coaching[PortalCoachingComponent - existente]

  Classification -->|resolve Grupo| GroupMgmt
  GroupMgmt -->|resolve CoachingProfile por nível| Coaching
  Queue -->|lê falhas| Classification
  Queue -->|lê planos pendentes| GroupMgmt
  Queue -->|lê casos abertos| Triage
```

### Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| ClassificationComponent | Classifica corredor em 1 de 12 grupos | GroupManagementComponent | ExceptionsQueueComponent | Classification |
| GroupManagementComponent | Gerencia os 12 grupos e planos-base | PortalCoachingComponent | ClassificationComponent, ExceptionsQueueComponent | Grupo, AtribuicaoManual |
| ClinicalTriageComponent | Triagem de sinais clínicos | — | ExceptionsQueueComponent | TriageCase |
| ExceptionsQueueComponent | Agregação em tempo real de pendências | Classification, GroupManagement, ClinicalTriage | — | (nenhuma) |
| PortalCoachingComponent | Editor de perfis/regras (existente) | — | GroupManagementComponent | CoachingProfile, Rule |

### Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| Classification | ClassificationComponent | id | corredorId, grupoId, metodo, status, criadoEm | Grupo (GroupManagementComponent) |
| Grupo | GroupManagementComponent | id | nivel, distancia, status, planoBase | CoachingProfile (PortalCoachingComponent) via `nivel` → `slug` |
| AtribuicaoManual | GroupManagementComponent | id | corredorId, grupoId, criadoEm | Grupo (GroupManagementComponent) |
| TriageCase | ClinicalTriageComponent | id | corredorId, sinal, status, laudoUrl, criadoEm | — |
| CoachingProfile | PortalCoachingComponent | id | slug, nome | — |
| Rule | PortalCoachingComponent | id | profileId, texto, status | CoachingProfile |

### External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| ClassificationComponent | Strava/Garmin API | third-party-api | Obter resultado do teste de 3km |

### Rationale

| Component | Why separate |
|---|---|
| ClassificationComponent | Lógica de negócio distinta (regras de corte/zona configuráveis), ciclo de mudança próprio (parâmetros ainda pendentes do Joelson), decisão explícita do usuário (Q4 em requirements-analysis) |
| GroupManagementComponent | Conceito de domínio novo e distinto de `CoachingProfile` — 12 grupos fixos vs. 3 perfis de método; decisão explícita do usuário (Q2) |
| ClinicalTriageComponent | Dado sensível (LGPD) com ciclo de vida e regras de acesso próprias, isolado dos demais |
| ExceptionsQueueComponent | Decisão explícita do usuário (Q3): agregação pura, sem dado próprio, para não duplicar o estado de pendência já mantido nos 3 componentes de origem |
| PortalCoachingComponent | Já existe, sem mudança de dados — mantido como está |

## Assumptions & Open Questions

None.
