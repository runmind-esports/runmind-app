# Interaction Specification — Portal do Treinador (RunMind)

Formato por `.claude/knowledge/aidlc-design-agent/component-spec-template.md`.

## GroupCard

| Field | Value |
|---|---|
| Component | GroupCard |
| Description | Card de um grupo de largada no Dashboard |
| Category | navigation |

### States
| State | Description | Trigger |
|---|---|---|
| default | status aprovado/pendente visível | page load |
| loading | skeleton no formato do card | fetch em andamento |
| hover/focus | destaque visual | mouseover / Tab |

### Accessibility
| Requirement | Implementation |
|---|---|
| ARIA role | button (navega ao ativar) |
| Keyboard | Tab para focar, Enter/Space navega para o detalhe |
| Contrast | WCAG AA (4.5:1 texto, 3:1 UI) |

## ExceptionsCounter

| Field | Value |
|---|---|
| Component | ExceptionsCounter |
| Description | Contador de casos pendentes em destaque no Dashboard/Fila |
| Category | feedback |

### States
| State | Description | Trigger |
|---|---|---|
| default | contagem por urgência | page load |
| loading | skeleton | fetch em andamento |
| error | banner de erro com botão "Tentar novamente" + último valor conhecido, marcado desatualizado [Q5; AC1.1.5] | falha no fetch |
| retrying | botão "Tentar novamente" mostra spinner, desabilitado durante a nova tentativa | clique no botão |

### Accessibility
| Requirement | Implementation |
|---|---|
| aria-live | `polite` — anuncia mudança de contagem e o resultado do retry |
| Keyboard | botão "Tentar novamente" é um `<button>` nativo, focável, Enter/Space ativa |
| Contrast | nunca só por cor; ícone + texto por nível de urgência |

## TriageCaseTable

| Field | Value |
|---|---|
| Component | TriageCaseTable |
| Description | Tabela de casos na aba de Triagem de Segurança (Tela 3) |
| Category | display |

### States
| State | Description | Trigger |
|---|---|---|
| default | linhas com corredor/sinal/status/ação | page load |
| loading | skeleton nas linhas da tabela | fetch em andamento |
| empty | "Nenhum sinal clínico reportado no momento." | lista vazia |

### Accessibility
| Requirement | Implementation |
|---|---|
| Markup | `<table>` semântico, `<th scope="col">` nos cabeçalhos |

## ExceptionsQueueList

| Field | Value |
|---|---|
| Component | ExceptionsQueueList |
| Description | Lista filtrável da Fila de Exceções (Tela 4) |
| Category | display |

### States
| State | Description | Trigger |
|---|---|---|
| default | itens filtráveis por urgência/grupo | page load |
| loading | skeleton nos itens da lista | fetch em andamento |
| empty | "Nenhuma exceção pendente — tudo em dia." | lista vazia |
| error | banner com botão "Tentar novamente" (mesmo padrão do ExceptionsCounter) [AC1.1.5] | falha no fetch |

### Accessibility
| Requirement | Implementation |
|---|---|
| Keyboard | filtros são `<select>` nativos com `<label>` visível; cada item é focável |

## PlanEditModal

| Field | Value |
|---|---|
| Component | PlanEditModal |
| Description | Modal de edição do plano-base de 12 semanas (texto livre por semana) [Q2] |
| Category | input |

### States
| State | Description | Trigger |
|---|---|---|
| default | textarea por semana, texto atual carregado | abrir modal |
| saving | botão "Salvar" desabilitado + spinner | submit |
| error | mensagem de erro inline, texto digitado preservado | falha ao salvar |

### Accessibility
| Requirement | Implementation |
|---|---|
| Keyboard | Escape fecha; foco preso dentro do modal; foco retorna ao botão "Editar plano" ao fechar |
| ARIA role | dialog, `aria-labelledby` no título do grupo |

## AthleteRow (estado misto)

| Field | Value |
|---|---|
| Component | AthleteRow |
| Description | Linha de corredor na tela de detalhe do grupo, com badge de origem da classificação [Q6] |
| Category | display |

### States
| State | Description | Trigger |
|---|---|---|
| automático | badge "🤖 Automático" | classificação automática aplicada |
| manual | badge "✋ Manual" | atribuição manual (fallback ou override) |
| falha | aviso inline + ação "Atribuir manualmente" | classificação automática falhou |

### Accessibility
| Requirement | Implementation |
|---|---|
| Contrast | badge nunca só por cor — ícone + texto |

## TriageCaseModal

| Field | Value |
|---|---|
| Component | TriageCaseModal |
| Description | Modal de um caso de triagem de segurança clínica [Q7] |
| Category | input/feedback |

### States
| State | Description | Trigger |
|---|---|---|
| default | disclaimer sempre visível, campo de laudo, status | abrir caso |
| aguardando laudo | sem SLA, sem contagem regressiva | status inicial |
| liberado / restrito | status atualizado pelo Joelson | decisão manual |

### Accessibility
| Requirement | Implementation |
|---|---|
| ARIA role | dialog; disclaimer com `role="note"` sempre lido primeiro pelo leitor de tela |
| Keyboard | Escape fecha; foco preso dentro do modal |

## Responsive Behaviour

Desktop apenas (confirmado em rough-mockups); nenhum breakpoint mobile/tablet definido nesta
intent.

## Assumptions & Open Questions

None.
