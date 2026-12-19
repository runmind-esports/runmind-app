# User Stories — Portal do Treinador (RunMind)

Uma história por grupo de requisito funcional (FR1–FR5), conforme decidido pelo usuário. Cada
história cobre, em critérios de aceitação separados, os sub-requisitos (`FR{n}.{m}`) daquele
grupo.

## US1.1 — Navegação do Portal do Treinador

**US1.1**: Como Joelson, eu quero uma navegação lateral própria do Portal do Treinador, para que
eu encontre rapidamente cada área do meu trabalho (grupos, fila de exceções, triagem) num só
lugar, sem abas internas fragmentadas. [FR1]

- **Priority**: Must Have
- **Depends on**: nenhuma (é a base sobre a qual as demais histórias são construídas)

### Acceptance Criteria

- **AC1.1.1**: Given que estou autenticado como `trainer`, When eu acesso o Portal do
  Treinador, Then vejo uma navegação lateral com 4 itens: Dashboard, Grupos, Fila de Exceções,
  Triagem de Segurança. [FR1]
- **AC1.1.2**: Given que estou no Dashboard, When a tela carrega, Then vejo, com destaque acima
  do grid de grupos, a contagem de casos pendentes na fila de exceções priorizados por
  urgência. [FR1.1]
- **AC1.1.3**: Given que estou no Dashboard, When a tela carrega, Then vejo o status
  (aprovado/pendente) de cada um dos 12 grupos. [FR1.2]
- **AC1.1.4**: Given que estou na tela de um grupo específico, When eu procuro editar perfis e
  regras daquele grupo, Then encontro o editor de perfis/regras já existente dentro da própria
  tela do grupo (não em um item de navegação separado). [FR1.3]
- **AC1.1.5** (erro): Given que a contagem da fila de exceções falha ao carregar, When eu abro
  o Dashboard, Then vejo uma mensagem de erro clara com opção de tentar novamente, em vez de um
  contador zerado ou ausente. [rough-mockups — review R-01]

## US1.2 — Classificação Automática de Corredores

**US1.2**: Como Joelson, eu quero que cada corredor seja classificado automaticamente em 1 de 12
grupos de largada, para que eu não precise atribuir grupo manualmente para cada novo corredor.
[FR2]

- **Priority**: Must Have
- **Depends on**: nenhuma outra história (mas depende de decisões de método do Joelson ainda
  pendentes — ver raid-log.md R1)

### Acceptance Criteria

- **AC1.2.1**: Given que um corredor completou a anamnese esportiva e o teste de 3km, When o
  sistema processa esses dados, Then o corredor é classificado automaticamente em 1 dos 12
  grupos (3 níveis × 4 distâncias). [FR2]
- **AC1.2.2**: Given que os cortes de tempo do teste de 3km e a fórmula de zonas ainda não
  foram definidos pelo Joelson, When o módulo de classificação é implementado, Then esses
  valores são parâmetros configuráveis no backend (`internal/classification/`), nunca valores
  fixos no código. [FR2.1, FR2.2]
- **AC1.2.3** (erro/fallback): Given que a classificação automática falha ou não pode ser
  calculada para um corredor, When isso ocorre, Then o corredor pode ser atribuído manualmente
  a um grupo (fallback já construído), sem bloquear seu fluxo. [FR2.3]
- **AC1.2.4** (parcial): Given que estou na tela de detalhe de um grupo, When alguns corredores
  foram classificados automaticamente e outros manualmente, Then vejo os dois tipos de
  classificação claramente distinguidos dentro do mesmo grupo. [FR2.4]

## US1.3 — Prescrição por Grupo (Plano de 12 Semanas)

**US1.3**: Como Joelson, eu quero revisar e aprovar um plano-base de treino de 12 semanas por
grupo, para que eu não precise montar uma planilha individual para cada corredor. [FR3]

- **Priority**: Must Have
- **Depends on**: US1.2 (uma classificação — automática ou manual — precisa existir antes de um
  corredor ter um grupo pra receber o plano)

### Acceptance Criteria

- **AC1.3.1**: Given que estou na tela de um grupo, When eu edito o plano-base, Then eu edito
  como texto livre por semana (markdown/texto corrido), sem campos estruturados. [FR3.1]
- **AC1.3.2**: Given que aprovo (ou ajusto) o plano-base de um grupo, When um novo corredor é
  classificado nesse grupo, Then ele recebe o plano aprovado diretamente, sem revisão
  individual. [FR3.2]
- **AC1.3.3**: Given que um grupo já tem um plano-base aprovado e corredores já classificados
  nele, When eu edito e republico o plano-base, Then a edição é retroativa e imediata — todos
  os corredores já no grupo passam a seguir o novo plano, sem histórico de versões anteriores
  sendo mantido. [FR3.2]
- **AC1.3.4**: Given que estou editando um plano-base ou um perfil/regra, When eu salvo, Then a
  mudança é publicada imediatamente, sem exigir aprovação adicional de nenhum outro papel.
  [FR3.3]

## US1.4 — Triagem de Segurança Clínica

**US1.4**: Como Joelson, eu quero uma aba dedicada para triar sinais clínicos reportados por
corredores, para que eu possa acolher cada caso e decidir com segurança, sem expor a Runmind a
responsabilidade clínica indevida. [FR4]

- **Priority**: Must Have
- **Depends on**: nenhuma (pode ser construída em paralelo a US1.2/US1.3)

### Acceptance Criteria

- **AC1.4.1**: Given que um corredor reporta um sinal clínico (ex.: lesão, pós-cirurgia), When
  eu abro o caso na aba de Triagem de Segurança, Then vejo um campo para anexar laudo
  médico/liberação e um status (`aguardando laudo` / `liberado` / `restrito`). [FR4.1]
- **AC1.4.2**: Given que estou respondendo a um caso de triagem, When não há resposta do
  corredor por um período, Then o caso permanece com status `aguardando laudo`, sem SLA formal
  de resposta nem escalonamento automático — a resposta é best-effort. [FR4.2]
- **AC1.4.3**: Given que abro qualquer caso de triagem, When a tela carrega, Then vejo sempre
  visível um disclaimer de não responsabilidade clínica. [FR4.3]
- **AC1.4.4** (vazio): Given que não há nenhum sinal clínico reportado, When eu abro a aba de
  Triagem de Segurança, Then vejo uma mensagem clara de que não há casos pendentes no momento.

## US1.5 — Fila de Exceções Consolidada

**US1.5**: Como Joelson, eu quero ver todos os casos pendentes (de qualquer fluxo) numa única
fila, para que eu não precise procurar pendências regra por regra em telas separadas. [FR5]

- **Priority**: Must Have
- **Depends on**: nenhuma (pode ser construída em paralelo a US1.2/US1.3/US1.4; consolida o
  que cada uma produz)

### Acceptance Criteria

- **AC1.5.1**: Given que existem casos pendentes de classificação com falha, prescrição
  pendente, ou triagem clínica, When eu abro a Fila de Exceções, Then vejo todos eles numa
  única lista, filtráveis por urgência e por grupo. [FR5]
- **AC1.5.2**: Given que estou na Fila de Exceções, When eu vejo um item, Then ele indica a
  urgência (alta/média/baixa) e permite abrir o caso diretamente na tela de origem. [FR5.1]
- **AC1.5.3**: Given que a contagem da fila muda, When eu volto ao Dashboard (US1.1), Then o
  destaque de contagem no Dashboard reflete o total atualizado. [FR5.2]
- **AC1.5.4** (vazio): Given que não há nenhuma exceção pendente, When eu abro a Fila de
  Exceções, Then vejo uma mensagem de confirmação de que tudo está em dia.

## INVEST Compliance Notes

- **Independent**: US1.1 é a base de navegação; US1.2/US1.4/US1.5 não dependem umas das outras;
  US1.3 depende de US1.2 (classificação precisa existir primeiro) — dependência explícita, não
  acidental.
- **Negotiable**: os detalhes de layout/copy permanecem abertos para a fase de Refined Mockups.
- **Valuable**: cada história entrega valor direto ao Joelson (menos tempo gasto, decisão mais
  segura) e indiretamente ao corredor (plano seguro e adequado).
- **Estimable**: histórias de tamanho médio-grande (uma por grupo de FR); a granularidade
  escolhida pelo usuário prioriza menos histórias a mais detalhamento por história — Delivery
  Planning pode subdividir em Units menores se necessário.
- **Small**: por serem uma história por grupo de FR (decisão do usuário), US1.2 e US1.3 em
  particular carregam vários critérios de aceitação; isso é aceito deliberadamente em troca de
  menos overhead de rastreamento nesta fase.
- **Testable**: todo critério de aceitação segue Given/When/Then com pelo menos um caminho
  feliz e um caso de erro/vazio/parcial por história.

## Assumptions & Open Questions

- Os cortes de tempo do teste de 3km e a fórmula de zonas (AC1.2.2) seguem pendentes do
  Joelson — ver requirements.md Open Questions.
