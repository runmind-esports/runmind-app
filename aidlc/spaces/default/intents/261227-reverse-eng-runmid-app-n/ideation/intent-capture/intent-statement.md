# Declaração de Intenção — Reescrita do app RunMind em Flutter

## Problem Statement

O objetivo deste trabalho é reescrever o app RunMind (hoje o runmind-app, em Next.js + Capacitor) em Flutter. A extração da lógica do app para um serviço Node.js separado não faz parte deste trabalho. [Q1]

O app atual tem limitações de desempenho e nas integrações nativas, como Health e compras no app. [Q4]

O app atual também traz risco de conformidade com as lojas, como Sign in with Apple, declarações de privacidade e rejeição do binário atual. [Q4]

A especificação do que precisa ser construído é o plano já existente no projeto irmão runmind-app-flutter (`.planning/ROADMAP.md` + `.planning/REQUIREMENTS.md`). O código TypeScript do runmid-app e o documento de design "Runmind fluxo de telas.html" servem só de referência de como é feito hoje e de UI, não como fonte da especificação. [Q2]

Este trabalho assume a reescrita daqui em diante: o plano do runmind-app-flutter passa a ser a especificação de entrada e o histórico, e o planejamento e a construção das fases restantes são feitos aqui. [Q3]

## Target Customer

| Quem | Como se beneficia | Source |
|------|-------------------|--------|
| Corredores que usam o RunMind no celular (iOS e Android) | Recebem o mesmo app que já usam, com paridade de funcionalidades, como app nativo | [Q5] [Q6] |
| Douglas, que mantém o app | Mantém uma base nativa no lugar de Next.js + Capacitor | [Q5] |

## Success Metrics

Esta primeira versão é bem-sucedida quando as três condições abaixo são verdadeiras (sim/não): [Q6]

- Paridade de funcionalidades com o app RunMind atual: tudo o que já existe no app está no Flutter. [Q6] [Q10] [Q11]
- O novo binário foi aceito nas duas lojas (App Store e Google Play). [Q6]
- O rollout escalonado foi concluído e chegou a 100% dos usuários. [Q6]

## Initiative Trigger

Não há data fixa que puxe a iniciativa; a meta é entregar o quanto antes. [Q7]

O que motiva a reescrita são as limitações do app atual e o risco de conformidade com as lojas descritos acima. [Q4]

## Initial Scope Signal

- Plano de trabalho: `mvp` (workflow-selected). [scope]
- Dentro desta primeira versão: tudo o que já existe no app RunMind. [Q10] [Q11]
- Fora desta primeira versão: a landing page, o Portal e as demais partes que hoje são só web; fica apenas o app RunMind. [Q11]

## Assumptions & Open Questions

- As páginas legais da web (`/privacy`, `/terms`, `/data-deletion`) ficam de fora do Flutter junto com a landing page e o Portal, dentro do "etc" da resposta à Q11. [assumption]
