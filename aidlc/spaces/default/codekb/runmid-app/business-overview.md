# Visão de Negócio — runmid-app

## Propósito

O RunMind (repo `runmid-app`) é o frontend de um **coach de corrida com IA** para o público brasileiro. O corredor entra com uma conta esportiva (Google, Strava ou Garmin — não há senha), responde um onboarding sobre seu nível e objetivos e passa a conversar com o coach por chat. O backend classifica o corredor em um grupo de treino, e o app mostra o plano da semana, eventos de corrida e integrações com relógios/apps.

Este código é a **referência de como o produto funciona hoje** para a reescrita do app mobile em Flutter. Ele não é a especificação da reescrita (que vive em `../runmind-app-flutter/.planning`).

## Públicos e superfícies

| Superfície | Rotas | Público | Na reescrita Flutter? |
|---|---|---|---|
| App do corredor | `/login`, `/onboarding`, `/chat`, `/group`, `/events`, `/training/*`, `/settings`, `/auth/*/callback` | corredor | **Sim** (referência) |
| Landing + lista de espera | `/`, modais de `waitlist` | visitante | Não (site web) |
| Páginas legais | `/terms`, `/privacy`, `/data-deletion` | todos | Só como links |
| Portal admin | `/portal/login`, `/portal/(admin)/{accounts,events,promo-codes,waitlist}` | operadores RunMind | Não |
| Portal do treinador | `/portal/trainer/{groups,groups/[id],triage,exceptions}` | treinador (Joelson) | Não |

## Jornada principal do corredor

1. **Login** (`features/auth`): botões Google, Strava e Garmin. Em produção (`runmind.com.br`) o login fica desligado e `/login` redireciona para `/` (`src/shared/lib/frontendHost.ts`).
2. **Callback OAuth** grava os tokens e consulta o perfil de treino; sem perfil → onboarding; com perfil → chat.
3. **Onboarding** (`features/onboarding`): boas-vindas, perguntas (nível, km semanais, maior distância, pace 5 km, teste de 3 km, objetivo/distância, dias preferidos, dia do longão, lesões, outras atividades, preferência de treino, força), passo de integrações, tela "aha moment" e planilha para download.
4. **Chat** (`features/chat`): tela inicial do app. Conversas, projetos (pastas com ícone), anexos de imagem, respostas em blocos (parágrafo, lista, vídeo do YouTube). Ao estourar o limite diário (HTTP 429) aparece mensagem com botão "Fazer upgrade".
5. **Menu lateral**: Chat, Plano de treino (`/group`), Eventos (`/events`) e acesso a Configurações (`/settings`).

## Funcionalidades por módulo

- **auth** — login OAuth sem senha; perfil derivado do JWT.
- **onboarding** — coleta o perfil de corredor (`POST /api/v1/training/profile`), que dispara a classificação automática em grupo no backend.
- **chat** — conversa com o agente de IA, projetos, anexos, limite diário.
- **my-group** — "Plano de treino": grupo do corredor, calendário/semana, pular dia, refazer teste de 3 km, "planejado vs ajustado".
- **events** — lista de provas com desconto e link de inscrição.
- **training** — dashboard, semana e histórico de atividades a partir do Strava (abas inferiores próprias; não está no menu lateral).
- **settings** — abas: integrações + dispositivo WhatsApp + CTA WhatsApp, planos, consumo (RunPoints), instalar app, conta/excluir conta.
- **strava / garmin / google-health** — conectar/desconectar fontes de dados (Google Health atrás da flag `GOOGLE_INTEGRATION_ENABLED`, hoje `true`).
- **integration-alert** — diálogo no chat que lembra de conectar uma integração se nenhuma estiver ligada (dispensável e persistível; ainda não commitado).
- **subscription** — planos `free`/`pro`/`premium`, checkout e portal de cobrança (Stripe pelo backend).
- **runPoints** — o saldo "mana" do backend exibido como "RunPoints" (consumo).
- **promoCode** — validar código promocional e guardar código pendente.
- **triage** — o corredor reporta um sinal (dor/lesão) que vira caso de triagem para o treinador.
- **whatsapp-cta** — link `wa.me` com token de inicialização e QR code para falar com o coach no WhatsApp.
- **whatsapp-device** — ver/desvincular o aparelho WhatsApp ligado (exige login recente: `REAUTH_REQUIRED`).
- **account** — excluir conta (com reautenticação via OAuth).
- **waitlist** / **landing** — site de pré-lançamento com contagem regressiva para `2027-01-04` (fora do escopo Flutter).
- **portal-*** — administração e portal do treinador (fora do escopo Flutter).

## Regras de negócio observadas

- Sem senha: identidade vem de Google, Strava ou Garmin (`LoginPage.tsx`).
- Produção é só lista de espera até o lançamento (`frontendHost.ts`, `waitlist/launch.ts`).
- Limite diário de uso no plano gratuito sinalizado por HTTP 429 (`chat/hooks/useChat.ts`).
- Um aparelho WhatsApp por conta; desvincular exige login recente (`whatsapp-device`, interceptor em `apiClient.ts`).
- Excluir conta e desvincular WhatsApp sobrevivem ao redirecionamento OAuth por marcadores em `sessionStorage`.
- Textos de interface em pt-BR; `<html lang="pt-BR">`; alguns módulos têm `i18n/translations.ts` (onboarding, whatsapp-cta, whatsapp-device).

## Glossário

- **Corredor** — usuário final do app.
- **Grupo** — turma de treino em que o backend classifica o corredor; tem plano semanal.
- **Teste de 3 km** — tempo usado na classificação (`teste3kmSegundos`).
- **Mana / RunPoints** — saldo de uso do chat.
- **Triagem** — caso clínico aberto por um sinal reportado.
- **Treinador** — profissional que revisa grupos, triagem e exceções no portal.
