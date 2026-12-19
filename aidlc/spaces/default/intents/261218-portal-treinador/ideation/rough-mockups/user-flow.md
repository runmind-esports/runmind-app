# User Flow — Portal do Treinador (RunMind)

## Primary Flow: Revisão de Grupo pelo Joelson

```
Flow: Revisão e aprovação do plano-base de um grupo
Persona: Joelson (Responsável Técnico / RT)
Trigger: Login no portal, ou notificação de um grupo com plano-base pendente
Steps:
  1. Dashboard dos 12 Grupos -> vê contagem de casos pendentes na fila de exceções (destaque) -> escolhe um grupo com status "Pendente"
  2. Detalhe do Grupo -> revisa o plano-base de 12 semanas gerado a partir do método -> decide aprovar ou ajustar
  3a. [Aprovar] -> plano-base marcado "Aprovado" -> todo novo corredor classificado nesse grupo recebe o plano direto
  3b. [Ajustar] -> edita semanas/regras do plano -> salva -> volta ao estado "Pendente" para nova revisão
Success outcome: Grupo com status "Aprovado"; novos corredores do grupo recebem o plano automaticamente, sem revisão individual
Error paths:
  - Classificação automática falhou para um corredor do grupo -> aviso inline no Detalhe do Grupo -> Joelson usa atribuição manual de grupo (fallback) para aquele corredor
  - Decisões de método pendentes (cutoffs de 3km, fórmula de zonas) ainda não definidas -> grupo permanece com classificação manual até a automação ser finalizada (ver RAID log R1)
```

## Secondary Flow: Triagem de Segurança Clínica

```
Flow: Acolhimento de um sinal clínico reportado
Persona: Joelson (RT)
Trigger: Corredor reporta lesão/condição no onboarding ou durante o plano; sistema sinaliza automaticamente
Steps:
  1. Fila de Exceções ou aba Triagem de Segurança -> vê o caso com prioridade "Alta"
  2. Abre o caso -> lê o sinal reportado -> envia mensagem de acolhimento pré-definida -> solicita laudo médico/liberação quando aplicável
  3. Corredor envia laudo (fora do portal, por canal já definido) -> Joelson atualiza status para "Liberado" ou mantém "Aguardando laudo"
Success outcome: Caso sai da fila de exceções com status "Liberado" e uma decisão registrada (recomendação de avaliação, restrição de plano, ou liberação)
Error paths:
  - Caso sem resposta do corredor por um período -> permanece "Aguardando laudo", visível na fila sem bloquear os demais casos
  - Sinal clínico grave sem processo detalhado ainda definido (ver OQ-B-10, pendência do Joelson) -> tratado caso a caso até o processo ser formalizado
```

## Information Architecture

```
Portal do Treinador
├── Dashboard (12 grupos + contador de exceções)
├── Grupos
│   └── [Grupo individual]
│       ├── Plano-base
│       ├── Classificação
│       └── Casos deste grupo
├── Fila de Exceções (consolidada, cross-grupo)
└── Triagem de Segurança
```

Navegação lateral fixa, 4 itens de topo (abaixo do limite de 7 recomendado); grupo individual
é alcançável em 2 cliques a partir do Dashboard. [ux-guide.md — Information Architecture]

## Assumptions & Open Questions

None.
