# Wireframes — Portal do Treinador (RunMind)

Baixa fidelidade (ASCII), desktop apenas. [Q4] Design system: Radix UI + Tailwind CSS + CVA,
já em uso no portal. [Q1] As telas abaixo cobrem as 6 capacidades e a hierarquia de valor
definidas em `intent-backlog.md`, dentro da fronteira de escopo confirmada em
`intent-statement.md`.

## Screen 1 — Dashboard dos 12 Grupos (entrada principal)

```
+--------------------------------------------------------------------+
| RunMind Portal        [Joelson ▾]                                  |
+------------+---------------------------------------------------------+
| Dashboard  |  Fila de Exceções: 7 pendentes  [Alta: 2] [Média: 4] [Baixa: 1] |
| Grupos     |  ------------------------------------------------------ |
| Fila       |  Grupos (12)                                            |
| Triagem    |  +------------+ +------------+ +------------+           |
|            |  | Iniciante  | | Iniciante  | | Iniciante  |  ...      |
|            |  | 5km        | | 10km       | | 21km       |           |
|            |  | Aprovado ✓ | | Pendente ⚠ | | Pendente ⚠ |           |
|            |  +------------+ +------------+ +------------+           |
|            |  (continua para Intermediário e Avançado × 4 distâncias)|
+------------+---------------------------------------------------------+
```

- Hierarquia: contagem de casos pendentes na fila (por urgência) é o elemento mais proeminente
  da tela, acima do grid de grupos. [Q3]
- Acessibilidade: `h1` = "RunMind Portal"; landmarks `header`/`nav`(side)/`main`; ponto de
  entrada por teclado é o link "Skip to content" antes do nav lateral; cada card de grupo é
  um `<button>` nativo (foco visível, Enter/Space ativa).

## Screen 2 — Detalhe do Grupo (classificação + prescrição)

```
+--------------------------------------------------------------------+
| ← Grupos   Intermediário · 10km                                    |
+----------------------------------------------------------------------+
| [Plano-base] [Classificação] [Casos deste grupo]                    |
| ------------------------------------------------------------------- |
| Plano-base de 12 semanas                           [Pendente ⚠]     |
| Semana 1-4: ...  Semana 5-8: ...  Semana 9-12: ...                  |
|                                            [Aprovar] [Ajustar]       |
+----------------------------------------------------------------------+
```

- Estado vazio: "Nenhum plano-base ainda — gerar a partir do método padrão" com ação primária.
- Estado de erro: se a classificação automática falhar para um corredor deste grupo, mostra
  aviso inline com opção de atribuição manual (fallback). [Q item dependency, scope-document.md]
- Acessibilidade: `h1` = "Intermediário · 10km"; landmark `main`; abas (`Plano-base` /
  `Classificação` / `Casos`) usam `role="tablist"`/`role="tab"`, navegáveis por setas.

## Screen 3 — Aba de Triagem de Segurança Clínica

```
+--------------------------------------------------------------------+
| Triagem de Segurança                                                |
+----------------------------------------------------------------------+
| Corredor         | Sinal reportado        | Status        | Ação     |
|-------------------|------------------------|----------------|----------|
| Ana M.           | Pós-cirurgia LCA       | Aguardando laudo | Ver caso |
| Carlos P.        | Canelite               | Liberado         | Ver caso |
+--------------------------------------------------------------------+
```

- Estado vazio: "Nenhum sinal clínico reportado no momento."
- Ao abrir um caso: mensagem de acolhimento pré-definida, campo para solicitar laudo médico/
  liberação, disclaimer de não responsabilidade clínica sempre visível.
- Acessibilidade: tabela com `<table>` semântico, cabeçalhos `<th scope="col">`; status nunca
  comunicado só por cor (ícone + texto, ex. "⏳ Aguardando laudo").

## Screen 4 — Fila de Exceções Consolidada

```
+--------------------------------------------------------------------+
| Fila de Exceções                       [Filtrar: Urgência ▾] [Grupo ▾]|
+----------------------------------------------------------------------+
| ⚠ Alta   | Ana M. — sinal clínico pendente              | Ver caso |
| ⚠ Média  | Grupo Avançado/42km — plano-base pendente    | Ver caso |
| ⚠ Baixa  | Carlos P. — classificação automática falhou  | Ver caso |
+--------------------------------------------------------------------+
```

- Esta é a tela que alimenta o contador em destaque no Dashboard (Screen 1). [Q3]
- Estado vazio: "Nenhuma exceção pendente — tudo em dia." com ícone de confirmação.
- Acessibilidade: filtros são `<select>` nativos com `<label>` visível; cada linha é focável e
  navegável por teclado em ordem de urgência.

## Assumptions & Open Questions

None.
