# Fluxo do usuário — Reescrita do app RunMind em Flutter

Entradas: `intent-statement.md`, `scope-document.md` (fluxo de valor: login → chat → eventos e plano → integrações → assinatura → treino, grupo e configurações → WhatsApp) e `intent-backlog.md`. Os códigos L, O, C, G e E são telas do documento "Runmind fluxo de telas.html". Os códigos W são telas novas de `wireframes.md`. Respostas em `rough-mockups-questions.md`.

## Fluxo principal: corredor novo (Q8)

```mermaid
flowchart TD
    A[Abre o app] --> B{Veio do app antigo sem sessao?}
    B -- sim --> W14[W14 Aviso: RunMind foi reescrito]
    B -- nao --> L1[L1 Login]
    W14 --> L1
    L1 --> P{Provedor}
    P -- Google --> L4[L4 Retorno: processando]
    P -- Strava ou Garmin --> L4
    P -- Apple no iOS --> L4
    L4 -- ok --> L5[L5 Conectado]
    L4 -- falha --> L6[L6 Erro] --> L1
    L5 --> N{Conta nova?}
    N -- sim --> O0[O0 Boas-vindas]
    O0 --> O8[O1 a O8 Perguntas do perfil]
    O8 --> O9[O9 Conectar apps]
    O9 --> O10[O10 Teste de 3km]
    O10 --> O11[O11 Criando o plano]
    O11 --> O12[O12 Semana 1]
    O12 --> C2[C2 Chat: inicio com plano]
    N -- nao --> C1[C1 Verificando sessao]
    C1 --> C2
```

<!-- Text fallback: o app abre. Quem veio do app antigo sem sessão vê primeiro o aviso W14. Depois vem o login L1 com Google, Strava, Garmin (Android) ou Apple (iOS), o retorno L4 e, se der certo, L5; se falhar, L6 volta ao login. Conta nova passa pelo onboarding: boas-vindas O0, perguntas O1 a O8, conectar apps O9, teste de 3km O10, criação do plano O11 e Semana 1 O12, e termina no chat C2. Conta existente passa pela verificação de sessão C1 e vai ao chat C2. -->

- **Persona:** corredor que instalou o app ou atualizou do app Capacitor.
- **Gatilho:** abrir o app sem sessão.
- **Sucesso:** o corredor chega ao chat (C2) com um plano da Semana 1.
- **Caminhos de erro:**
  - falha no provedor de login → L6 → volta para L1;
  - conta excluída → L3;
  - erro ao salvar o onboarding → O10c, com nova tentativa;
  - teste de 3km pulado → O10b, e o plano segue sem o tempo.

## Fluxos secundários

### Corredor que já tem conta

`Abre o app → C1 Verificando sessão → C2 (com plano) ou C3 (sem plano)`. Se a sessão venceu e não dá para renovar, o app leva a L1.

### Navegar pelo app (Q2)

```
[C2/C5 Chat] --abre menu--> [C9 Menu lateral] --+--> [G6 Plano / Meu Grupo]
                                                 +--> [W9 Treino]
                                                 +--> [E4 Eventos]
                                                 +--> [W1 Configuracoes]
                                                 +--> [C10..C12 Conversas e projetos]
Qualquer area --voltar--> [Chat]
```

<!-- Text fallback: do chat, o menu lateral C9 leva a Plano/Meu Grupo, Treino, Eventos, Configurações e às conversas e projetos. De qualquer área, voltar leva ao chat. -->

### Conectar uma integração (Strava, Saúde, Garmin)

1. W1 Integrações (ou W13 alerta, ou W9 "Conecte seu Strava") → toca em [ Conectar ].
2. Strava e Garmin abrem o navegador do sistema para autorizar. A volta para o app depende do Universal/App Link em runmind.com.br, que é um bloqueio do plano GSD já registrado na feasibility.
3. Saúde abre o pedido de permissão nativo (HealthKit ou Health Connect).
4. O cartão passa por "Conectando" e termina em "Conectado" (W2).
5. Erro: o cartão mostra "Falhou" e [ Tentar de novo ]. Se a permissão de Saúde for negada, aparece a explicação e um atalho para os ajustes do sistema.

### Assinar o Premium

1. C8 Limite diário no chat, W5 Consumo, ou W1 → Planos (W3).
2. [ Assinar ] abre a folha nativa da loja.
3. Sucesso → W4 "Você agora é Premium". Cancelada ou erro → W4 erro, sem cobrança.
4. Também é possível aplicar um código promocional em W3, ou usar "Restaurar compras".

### Relatar dor e triagem (plano de treino)

`G6 Calendário → G8 Relatar dor → G9 Dor registrada, plano ajustado` ou `G10 Sinal grave, treino pausado`. Esse fluxo vem inteiro do documento de design.

### Vincular o WhatsApp

`W1 Integrações → W8 [ Abrir no WhatsApp ] → o app do WhatsApp abre com a conversa do RunMind → o cartão W8 passa a "Vinculado"`. Para desvincular: [ Desvincular ] → confirmação → se o servidor pedir, um login novo → "sem dispositivo".

### Excluir a conta

`W6 Conta → Excluir minha conta → W7 confirmação → (login novo se o servidor pedir) → L3 Conta excluída`.

## Assumptions & Open Questions

- O retorno do login e da conexão com Strava e Garmin depende do Universal/App Link em runmind.com.br, que ainda não existe. Até lá, esses dois caminhos não fecham de ponta a ponta. O bloqueio é do plano GSD e já está registrado na feasibility.
- O fluxo da lista de espera não aparece aqui porque, no app atual, ela só existe na landing page (ver `wireframes.md`).
