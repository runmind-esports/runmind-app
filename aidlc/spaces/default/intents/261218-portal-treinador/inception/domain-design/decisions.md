# Architecture Decision Records — Domain Design (Portal do Treinador)

## ADR-001: Grupo como componente novo e separado de CoachingProfile

- **Context**: o domínio já tem `CoachingProfile` (3 perfis de método: inicio/base/estruturado).
  Esta intent introduz "Grupo" — 12 grupos fixos de largada (3 níveis × 4 distâncias), cada um
  com seu próprio plano-base. Os dois conceitos soam parecidos mas respondem a perguntas de
  negócio diferentes.
- **Decision**: `Grupo` é modelado em um componente novo (`GroupManagementComponent`),
  mantendo suas próprias entidades (`Grupo`, `AtribuicaoManual`) sem duplicar dados de
  `CoachingProfile`. O vínculo entre os dois é um mapeamento fixo: `Grupo.nivel` resolve para
  um `CoachingProfile.slug` (1 perfil por nível — iniciante/intermediário/avançado —,
  compartilhado pelas 4 distâncias daquele nível). `GroupManagementComponent` depende de
  `PortalCoachingComponent` para resolver esse perfil; a tela de Grupo (FR1.3) usa esse
  vínculo para saber qual editor de perfil/regras exibir.
- **Consequences**: positivo — evita sobrecarregar `CoachingProfile` com um conceito de
  domínio distinto (12 grupos vs. 3 perfis), reaproveita o editor já construído sem duplicar
  dados; negativo — o mapeamento fixo nível→perfil precisa ser validado contra os 3 slugs já
  seedados (`inicio`/`base`/`estruturado`), que não devem ser renomeados sem migração (ver
  technical-environment.md — What Must Not Change).
- **Alternatives Rejected**: estender `CoachingProfile` para tratar os 12 grupos como um novo
  tipo de perfil — rejeitado pelo usuário (Q2) por misturar dois conceitos de negócio com
  ciclos de vida e regras diferentes. Também rejeitado: nenhum vínculo entre `Grupo` e
  `CoachingProfile` — a revisão de arquitetura apontou que, sem vínculo, a tela de Grupo não
  teria como saber qual perfil exibir (FR1.3); o usuário confirmou o mapeamento fixo
  nível→perfil como a correção.

## ADR-004: Triagem de Segurança Clínica como componente isolado

- **Context**: dados de sinais clínicos/laudos são dado sensível sob a LGPD, com regras de
  acesso e ciclo de vida (`aguardando laudo` → `liberado`/`restrito`) distintos dos demais
  fluxos desta intent.
- **Decision**: `ClinicalTriageComponent` é um componente isolado, com entidade própria
  (`TriageCase`), sem relação de dados com `Grupo`, `Classification` ou `CoachingProfile`.
- **Consequences**: positivo — isola o dado mais sensível do domínio, facilita controle de
  acesso dedicado numa etapa futura de NFR/segurança; negativo — nenhuma correlação automática
  entre um `TriageCase` e o `Grupo` do corredor (se necessária depois, exigiria uma referência
  adicional).
- **Alternatives Rejected**: unificar como sub-recurso de `GroupManagementComponent` —
  rejeitado por misturar dado de saúde sensível com o ciclo de vida operacional dos grupos;
  unificar com `ExceptionsQueueComponent` — rejeitado porque a fila é um agregador sem
  entidade própria (ADR-002), não um lugar apropriado para armazenar dado clínico.

## ADR-002: Fila de Exceções como agregação em tempo real, sem entidade própria

- **Context**: FR5 pede uma fila consolidada de pendências vindas de 3 fontes diferentes
  (classificação, plano-base, triagem clínica).
- **Decision**: `ExceptionsQueueComponent` é um componente de leitura/agregação, sem entidade
  própria — consulta os 3 componentes de origem diretamente.
- **Consequences**: positivo — nenhum estado duplicado, sem risco de dessincronia entre a fila
  e os componentes de origem; negativo — a consulta agregada precisa tocar 3 fontes de dados a
  cada carregamento (sem cache nesta intent, dado o volume baixo esperado no MVP).
- **Alternatives Rejected**: `ExceptionItem` como entidade própria, publicada pelos outros
  componentes — rejeitado pelo usuário (Q3): adicionaria um passo de sincronização e risco de
  a fila ficar dessincronizada do estado real.

## ADR-003: Classificação automática como módulo backend novo e isolado

- **Context**: a classificação depende de parâmetros de método (cortes de 3km, fórmula de
  zonas) ainda pendentes do Joelson, e de integração com Strava/Garmin.
- **Decision**: `ClassificationComponent` é um componente novo e isolado, já decidido na etapa
  de Requirements Analysis (FR2.1).
- **Consequences**: positivo — isola a incerteza de método (parâmetros ainda não definidos) do
  resto do domínio; negativo — nenhum, é a única opção já confirmada anteriormente.
- **Alternatives Rejected**: nenhuma — decisão herdada de Requirements Analysis, não
  revisitada aqui.

## Assumptions & Open Questions

None.
