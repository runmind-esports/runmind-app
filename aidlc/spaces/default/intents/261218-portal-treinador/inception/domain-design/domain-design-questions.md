# Domain Design — Questions

## Q1. O que já está decidido pelas etapas anteriores

- Classificação automática: novo módulo `internal/classification/` em runmid-api, separado de `portal-coaching`. (requirements.md FR2.1)
- Editor de perfis/regras existente (`portal-coaching`: `CoachingProfile`/`Rule`/override) continua como está no backend; só a UI de acesso muda de lugar (fica dentro da tela do grupo). (requirements.md FR1.3)
- Propagação de edição do plano-base é retroativa e imediata, sem histórico de versões. (requirements.md FR3.2)

- A. All correct
- B. Some need changing
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Arquitetura] O conceito de "Grupo" (12 grupos de largada fixos: 3 níveis × 4 distâncias, cada um com seu plano-base) é diferente de `CoachingProfile` (os 3 perfis de método já existentes: inicio/base/estruturado). Isso deve ser:

A. Um componente novo e separado (`GroupManagement`), que possui a entidade `Grupo` e seu plano-base, sem relação de dados com `CoachingProfile`
B. Uma extensão de `CoachingProfile` existente, tratando os 12 grupos como um novo tipo de perfil
C. Not yet defined
X. Other (please specify)

[Answer]: A. Um componente novo e separado (`GroupManagement`), que possui a entidade `Grupo` e seu plano-base, sem relação de dados com `CoachingProfile`

## Q3. [Arquitetura] A Fila de Exceções Consolidada (FR5) deve ser:

A. Um componente de agregação/leitura, sem entidade própria — consulta casos pendentes nos componentes de Classificação, Grupo e Triagem em tempo real
B. Um componente com sua própria entidade (`ExceptionItem`), que os outros componentes publicam/atualizam explicitamente
C. Not yet defined
X. Other (please specify)

[Answer]: A. Um componente de agregação/leitura, sem entidade própria — consulta casos pendentes nos componentes de Classificação, Grupo e Triagem em tempo real

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
