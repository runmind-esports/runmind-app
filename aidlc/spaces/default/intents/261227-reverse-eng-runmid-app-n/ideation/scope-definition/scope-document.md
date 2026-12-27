# Documento de Escopo — Reescrita do app RunMind em Flutter

Entradas: `intent-statement.md`, `feasibility-assessment.md`, `constraint-register.md`. Respostas desta etapa em `scope-definition-questions.md`.

## Escopo mínimo viável

Paridade total com o app RunMind atual: tudo o que o app tem hoje existe no Flutter, publicado no mesmo app das lojas (`com.br.runmind.app`), com rollout escalonado até 100% (intent-statement, Q3).

## Dentro do escopo

- Todas as capacidades do app atual (lista no `intent-backlog.md`), incluindo Meu Grupo, códigos promocionais, lista de espera, alerta de integração, CTA do WhatsApp e triagem (Q2).
- Sign in with Apple no iOS e validação de compras nativas, como as duas únicas mudanças de backend (constraint-register C-T1).
- Conformidade com LGPD e com as exigências das lojas (constraint-register C-R1, C-R2).
- Construção do zero: o código já escrito no runmind-app-flutter não é reaproveitado, e o plano GSD é a spec (Q1).

## Fora do escopo

- Landing page, Portal (admin e treinador) e páginas legais, que continuam na web (intent-statement).
- Mudanças de backend além das duas exceções (constraint-register C-T1).
- Funcionalidades novas além da paridade, exceto o Sign in with Apple (feasibility-assessment).

## Prioridade e ordem

- Tudo é Must para o rollout chegar a 100% (Q3).
- A ordem segue o plano GSD (Q4).
- Nenhuma capacidade tem prazo próprio, e o trabalho não tem data fixa (Q5, intent-statement).

## Fluxo de valor

O corredor entra (login) → conversa com o coach (chat) → vê eventos e seu plano → conecta Strava/Health/Garmin → assina → acompanha treino, grupo e configurações → vincula o WhatsApp. O app chega às lojas e substitui o Capacitor.

## Assumptions & Open Questions

None.
