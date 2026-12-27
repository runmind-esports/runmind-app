# Mapa do design system — web para Flutter

Este mapa liga a identidade visual do app atual (`src/app/globals.css` e `tailwind.config.ts` do runmid-app) ao Flutter. Ele cumpre o FR1.6 e o AC1.2.2: o app usa os mesmos tokens de cor, espaçamento e fonte da web, e o tema escuro e o claro seguem o sistema (Q1). Os componentes base são do Material 3, como decidido nos wireframes.

## Cores

| Token web | Claro | Escuro | Flutter (`ColorScheme` / extensão) |
|-----------|-------|--------|------------------------------------|
| `--background` | #F0F0F3 | #14162E | `surface` |
| `--background-secondary` | #E8E9EC | #1C2040 | `surfaceContainer` |
| `--background-tertiary` | #DDDDE2 | #252952 | `surfaceContainerHigh` |
| `--foreground` | #1A1A2E | #E4E4E7 | `onSurface` |
| `--foreground-muted` | #6B7280 → **#4B5563** (ver abaixo) | #9CA3AF | `onSurfaceVariant` |
| `--border` | #E5E5EA | branco a 8% | `outlineVariant` |
| `--accent` | #00DB4D | #00DB4D | `primary` |
| `--accent-hover` | #00C244 | #00C244 | estado pressionado do `primary` |
| `--accent-dim` | verde a 12% | verde a 12% | `primaryContainer` |
| texto sobre `--accent` | #14162E (navy) | #14162E | `onPrimary` |
| `--bubble-user` | #F5F6F7 | #1C2040 | `RunMindColors.bubbleUser` (extensão) |
| `--status-approved` | #00F48B | #00F48B | `RunMindColors.success` |
| `--status-pending` | #FF4D4D | #FF4D4D | `error` (ver abaixo) |
| `--level-*` | iguais nos dois temas | | `RunMindColors.levelBeginner/Structured/Advanced` |

## Contraste medido (WCAG 2.1, texto normal pede 4.5:1)

| Par | Razão | Resultado |
|-----|-------|-----------|
| `--foreground` sobre `--background`, claro | 15.0 | Passa |
| `--foreground` sobre `--background`, escuro | 13.98 | Passa |
| `--foreground-muted` sobre `--background`, escuro | 6.99 | Passa |
| `--foreground-muted` #6B7280 sobre `--background`, claro | 4.25 | **Não passa.** Proposta: #4B5563 (6.64) |
| `--accent` como texto sobre `--background`, escuro | 9.49 | Passa |
| `--accent` como texto sobre `--background`, claro | 1.64 | **Não passa.** No tema claro, o verde só aparece como fundo de botão, com texto navy por cima (9.49); links e texto de destaque usam `onSurface` sublinhado |
| `--status-pending` como texto, escuro | 5.42 | Passa |
| `--status-pending` como texto, claro | 2.88 | **Não passa.** No tema claro, o texto de erro usa #C62828 (cerca de 4.9). O vermelho atual fica só no ícone, que vem sempre com texto ao lado |

A única mudança que esses ajustes trazem em relação à web está no tema claro. Ela é proposta aqui e precisa do seu aceite no gate. [assumption]

## Tipografia

| Web | Flutter | Uso |
|-----|---------|-----|
| Manrope (`font-sans`) | `TextTheme` base, via `google_fonts` embutido no app | Texto de interface |
| Poppins (`font-display`) | `displaySmall`, `headlineMedium`, `titleLarge` | Títulos das telas |
| `text-message` 15/1.6 | `bodyLarge` 15, altura 1.6 | Bolhas do chat |
| `text-timestamp` 13/1.4 | `bodySmall` 13, altura 1.4 | Horário e metadados |

| Design de referência | Flutter | Uso |
|----------------------|---------|-----|
| Inter 14/1.7 | `RunMindText.chat` | Só no texto das mensagens do chat, como no design de referência |
| Poppins 700, 14 | `labelLarge` dos botões de login e títulos de cabeçalho | |

- Barlow e Barlow Condensed são da landing page e não entram no app.
- Fonte: o quadro "Cores e tipografia" do design "Runmind Android: fluxo de telas", que traz os mesmos valores do código web.

### Paletas extras do design de referência

| Uso | Cores |
|-----|-------|
| Onboarding (sempre escuro) | fundo #0B0C1D, cartão #1E2140 a 55%, borda #383C66, texto #F2F3F7, texto fraco #9296B3, verde escuro #00B543 |
| Tipos de treino | descanso #A8ADBE, corrida fácil #00DB4D, qualidade #F59E0B, longão #3B82F6, prova #E11D48 |
| Login (sempre claro) | fundo #FFFFFF, texto #14162E, texto fraco #6B7088 (a página usa #4B5066 para passar de 4.5:1) |
| Provedores | Strava #FC4C02 com texto navy (o branco atual dá cerca de 3:1 e não passa); Garmin #007CC3 com branco; Apple preto com branco |
- A escala respeita a fonte do sistema até 200%. Nenhum texto usa `textScaler` fixo.

## Espaçamento, raio e movimento

| Web | Flutter |
|-----|---------|
| Escala do Tailwind (4 px) | `RunMindSpacing` com xs 4, sm 8, md 12, lg 16, xl 24, 2xl 32 |
| Botões e campos | `BorderRadius.circular(12)` |
| Cartões | `BorderRadius.circular(16)` |
| `rounded-bubble`, `rounded-input` 1.5rem (campo do chat) | `BorderRadius.circular(24)` |
| Cartão do onboarding | `BorderRadius.circular(26)` |
| `shimmer` 1.5 s | Esqueleto com shimmer de 1.5 s |
| `slide-in-*` 300 ms ease-out | Transição de rota de 300 ms, `Curves.easeOut` |
| `progress-spring`, `check-pop` | `Curves.elasticOut`, 300–500 ms |
| Movimento reduzido do sistema | Ligado: animações viram troca direta |

Os cartões não usam borda por padrão. A separação vem do fundo (`surfaceContainer`) e do espaçamento. Borda só aparece quando tem significado (foco, campo com erro).

## Componentes

| Necessidade | Componente Flutter | Nota |
|-------------|--------------------|------|
| Botão principal | `FilledButton` | Verde com texto navy, altura mínima 48 |
| Botão secundário | `OutlinedButton` / `TextButton` | |
| Ação destrutiva | `TextButton`, cor `error` | "Excluir conta", "Desconectar" |
| Abas internas (Configurações, Treino) | `SegmentedButton` ou `TabBar` rolável | Rótulo sempre em texto |
| Seletor de tema e de idioma | `SegmentedButton` | W6 |
| Menu lateral C9 | `NavigationDrawer` | O chat é a tela inicial (FR4.1) |
| Diálogos (W7, W13, confirmações) | `AlertDialog` | |
| Resultado da compra (W4) | `Dialog` | |
| Cartão de integração (W2) | `Card` próprio, `IntegrationCard` | Ver `interaction-spec.md` |
| Faixa de erro e sem conexão | `MaterialBanner` | |
| Esqueleto | Widget próprio, `SkeletonBox` | |
| Barra de RunPoints (W5) | `LinearProgressIndicator` mais texto | |
| Login com Apple | `sign_in_with_apple` | Segue a diretriz visual da Apple |

## Assumptions & Open Questions

- Os três ajustes de contraste do tema claro (texto secundário, verde como texto e vermelho de erro) mudam a cor em relação à web. Eles ficam propostos e dependem do seu aceite. [assumption]
- As fontes vão embutidas no app, sem download em tempo de execução, para não depender de rede na primeira abertura. [assumption]
