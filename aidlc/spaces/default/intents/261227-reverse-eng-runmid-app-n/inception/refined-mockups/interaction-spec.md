# Especificação de interação

Formato: um bloco por componente, no modelo de componente do time de design. Os estados "hover" e o teclado não se aplicam: o app é só para celular. Em "Responsivo" vale só o celular na vertical, porque tablet e paisagem estão fora do escopo.

## Padrões de interação do app

| Padrão | Onde | Regra |
|--------|------|-------|
| Navegação por menu lateral | C9 | O chat é a tela inicial. O menu leva às outras áreas e voltar sempre retorna ao chat (FR4.1) |
| Abas internas | Configurações (Integrações, Planos, Consumo, Conta) e Treino (Dashboard, Semana, Histórico) | Valem só dentro da área |
| Assistente em passos | Onboarding O0–O12 | Um passo por tela, com progresso em texto, voltar sem perder respostas e retomada no passo sem resposta |
| Confirmação antes de destruir | Desconectar, Desvincular, Sair, Excluir conta | Diálogo com o foco na opção segura |
| Folha nativa | Compra na loja, permissão de Saúde, navegador do sistema (OAuth, links legais) | O app só mostra o resultado quando a folha fecha |
| Tentar de novo | Toda falha de rede ou de servidor | O mesmo botão, no mesmo lugar (faixa no topo ou no cartão) |
| Atualização forçada | Qualquer chamada que receba 426 | Tela M1, que bloqueia o app |

## IntegrationCard (W2)

| Field | Value |
|---|---|
| Component | IntegrationCard |
| Description | Mostra e altera a conexão com Strava, Saúde, Garmin ou WhatsApp |
| Category | display / input |

### States

| State | Description | Trigger |
|---|---|---|
| default (desconectado) | Logo, nome, benefício e [ Conectar ] | Integração inativa |
| loading (conectando) | Spinner e "Conectando" | Toque em Conectar; volta do navegador |
| conectado | Ícone (ok), "Conectado", última sincronização e [ Desconectar ] | Servidor confirma |
| error (falhou) | Ícone (!), "Não conseguimos conectar" e [ Tentar de novo ] | Falha ou 30 s sem resposta |
| permissão negada | Ícone (!), "Permissão negada" e [ Abrir ajustes ] | Saúde negada no sistema |
| oculto | O cartão não aparece | Recurso desligado no servidor (WhatsApp) |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| provider | enum strava \| health \| garmin \| whatsapp | yes | — | Qual integração |
| status | enum disconnected \| connecting \| connected \| failed \| denied | yes | — | Estado atual |
| lastSync | DateTime? | no | — | Mostrado quando conectado |
| onConnect / onDisconnect / onRetry | callback | yes | — | Ações |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| celular (<600dp) | Largura cheia. O botão vai para baixo do texto quando a fonte está acima de 130% |

### Accessibility

| Requirement | Implementation |
|---|---|
| Role | `Semantics(container: true, label: '<provedor>')` |
| Label | Botão "Conectar <provedor>" (não só "Conectar") |
| Contrast | 4.5:1 no texto do estado |
| Screen reader | Anuncia "<provedor>, <estado>" |
| Focus management | Depois de conectar, o foco fica no próprio cartão |

### Usage Example

```dart
IntegrationCard(
  provider: Provider.strava,
  status: IntegrationStatus.connected,
  lastSync: lastSync,
  onDisconnect: confirmDisconnect,
)
```

## StatusBanner (sem conexão, erro, faixa de carregamento)

| Field | Value |
|---|---|
| Component | StatusBanner |
| Description | Faixa no topo para sem conexão ou erro do servidor, com Tentar de novo |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| offline | Ícone de nuvem cortada, "Sem conexão" e [ Tentar de novo ] | Sem rede |
| error | Ícone (!), "Não foi possível carregar agora" e [ Tentar de novo ] | 5xx ou 30 s (120 s no chat) |
| retrying | O botão vira spinner | Toque em Tentar de novo |
| hidden | Some | A chamada deu certo |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| kind | enum offline \| error | yes | — | Tipo |
| onRetry | callback | yes | — | Repete a chamada |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| celular | Largura cheia, abaixo da barra superior; o texto quebra linha em 200% |

### Accessibility

| Requirement | Implementation |
|---|---|
| Role | `Semantics(liveRegion: true)` |
| Label | Texto visível |
| Screen reader | Anunciado quando aparece |
| Focus management | Não rouba o foco |

### Usage Example

```dart
StatusBanner(kind: BannerKind.offline, onRetry: ref.invalidate(...))
```

## ConfirmDialog (W7, desconectar, desvincular, sair)

| Field | Value |
|---|---|
| Component | ConfirmDialog |
| Description | Confirma uma ação que não pode ser desfeita |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| default | Título, explicação, [ Cancelar ] e [ <ação> ] | Toque na ação destrutiva |
| loading | Botão da ação com spinner; Cancelar desativado | Confirmar |
| error | Texto de erro dentro do diálogo; os dois botões ativos | Falha |
| reauth | Fecha, abre o login do mesmo provedor e volta | Servidor pede login novo |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| title, body | String (ARB) | yes | — | Texto |
| actionLabel | String | yes | — | "Excluir conta", "Desconectar"… |
| onConfirm | Future callback | yes | — | Ação |
| warning | String? | no | — | Ex.: aviso de assinatura ativa na W7 |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| celular | Diálogo centralizado; os botões empilham em 200% |

### Accessibility

| Requirement | Implementation |
|---|---|
| Role | dialog, título como cabeçalho |
| Focus management | O foco começa em Cancelar e volta ao botão de origem ao fechar |
| Screen reader | Lê título e explicação ao abrir |

### Usage Example

```dart
ConfirmDialog(title: l10n.deleteTitle, actionLabel: l10n.deleteAction, onConfirm: deleteAccount)
```

## AppearanceSelector (W6: tema e idioma)

| Field | Value |
|---|---|
| Component | AppearanceSelector |
| Description | Controles segmentados de tema (Sistema, Claro, Escuro) e idioma (Português, English) |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | Mostra a escolha salva; o tema padrão é Sistema | Abre a W6 |
| changed | Aplica na hora, sem reiniciar, e salva no aparelho | Toque |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| themeMode | ThemeMode | yes | system | Tema |
| locale | Locale | yes | idioma do sistema se for pt ou en; senão pt-BR | Idioma |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| celular | Segmentos em linha; em 200% passam para uma lista de opções |

### Accessibility

| Requirement | Implementation |
|---|---|
| Role | Grupo de botões de opção, com o selecionado anunciado |
| Label | "Tema" e "Idioma" visíveis |
| Contrast | A seleção tem ícone de check, não só cor |

### Usage Example

```dart
AppearanceSelector(themeMode: mode, locale: locale, onChanged: save)
```

## ChatComposer e mensagem (C2/C5)

| Field | Value |
|---|---|
| Component | ChatComposer |
| Description | Campo de mensagem com anexo e enviar |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | Campo vazio e enviar desativado | Abre o chat |
| typing | Enviar ativo | Texto digitado |
| loading (enviando) | Campo bloqueado; "O coach está escrevendo" | Enviar |
| error | A mensagem fica marcada como "Não enviada", com [ Tentar de novo ] | Falha ou 120 s |
| limite | Campo desativado; cartão C8 com [ Ver planos ] | RunPoints esgotados |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| onSend | Future callback | yes | — | Envia |
| attachments | List | no | [] | Anexos (C10–C12) |
| disabledReason | enum? | no | — | limite / enviando |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| celular | Fixo acima do teclado; cresce até 5 linhas e depois rola |

### Accessibility

| Requirement | Implementation |
|---|---|
| Label | Campo "Mensagem para o coach"; botões "Enviar" e "Anexar arquivo" |
| Screen reader | "O coach está escrevendo" como liveRegion |

### Usage Example

```dart
ChatComposer(onSend: sendMessage, disabledReason: quota.exhausted ? Reason.limit : null)
```

## Transições de tela

| De | Para | Gatilho | Animação |
|----|------|---------|----------|
| Qualquer tela | M1 | Resposta 426 | Substitui a pilha inteira, sem animação |
| L4 | C2 ou O0 | Login aceito | Fade de 300 ms |
| C9 | Área escolhida | Toque no item | Slide de 300 ms, `easeOut` |
| W3 | Folha da loja → W4 | [ Assinar ] | Folha nativa, depois diálogo |
| W7 | L1 + L3 | Conta excluída | Substitui a pilha |

## Página publicada

Página de alta fidelidade (privada): https://claude.ai/artifact/MnqLFgeFdDa9vxG6ovqApi. Os quadros C5, S1 e S16 mostram, nesta ordem, o `StatusBanner`, o `IntegrationCard` e o `AppearanceSelector` funcionando. Os comportamentos já anotados no design de referência valem também. Um exemplo é "Excluir conversa age na hora, sem confirmação" (C10). A diferença fica em S1 "Desconectar" e S16 "Sair": nessas duas ações o Flutter pede confirmação, como decidido nos wireframes.
