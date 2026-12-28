## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T20:19:06Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/performance-design.md > Renovação única; Cancelamento; e security-design.md > Armazenamento (clear) | A renovação usa um "cliente separado", e o cancelamento só cobre o `CancelToken` das chamadas de serviço. Se o corredor sair, ou a conta for excluída, enquanto um refresh está em curso, o refresh pode terminar depois do `clear()` e gravar tokens novos. A sessão volta sem ninguém ter pedido. Isso contradiz NFR2.6 (apagar tudo e cancelar as chamadas em curso antes da L1) e o texto "nenhuma tela vê a L1 com token ainda gravado". | Dizer que o refresh também leva o `CancelToken` da sessão. Dizer que a gravação do resultado do refresh confere a geração da sessão (ou um contador de época) e é descartada se a sessão já terminou. Ordenar `clear()` e gravação com exclusão mútua. Acrescentar o caso ao teste da máquina de estados. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/performance-design.md > Renovação única (Um `Future` por vez) | O `Future` compartilhado é limpo ao terminar. Uma chamada enviada antes do refresh que receba 401 depois dele abre um segundo refresh, com o token já renovado. Isso quebra a garantia "exatamente 1 refresh" de NFR4.1 e R12 fora do caso de 10 respostas simultâneas. Se o backend rotaciona o refresh token, o segundo refresh pode ser recusado e encerrar a sessão por engano (R13). | Registrar no pedido o token com que foi enviado. No 401, se o token atual já é outro, repetir a chamada com o token atual sem novo refresh. Acrescentar esse caso (401 tardio) ao teste de NFR4.1. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/security-design.md > Sentry (`beforeSend`) | Só remove valores que "pareçam JWT". O `refreshToken` do retorno do Google, o `userId` e o texto das mensagens do chat não têm esse formato. Mensagem de exceção ou `DioException` com corpo, URL `runmind://…?…` e breadcrumbs de navegação ou de interação podem levar esses dados ao Sentry. NFR2.2 diz que nenhum token, URL de retorno ou texto de chat vai ao Sentry, e o teste previsto só procura o token de teste. | Definir o filtro como lista de permissão. Remover ou sanear `message` e `value` de exceções, breadcrumbs de navegação e de UI. Mascarar qualquer `runmind://` e qualquer trecho de corpo de requisição ou resposta. Ampliar o teste para refresh token, URL de retorno e texto do chat. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/security-design.md > Retorno do login (Uma porta só) | O desenho afirma que todo `runmind://oauth/callback` passa só pelo ProviderReturns via `app_links`. Com go_router, o Flutter entrega por padrão o link de entrada ao roteador. Isso gera tentativa de casar a rota, tela de erro ou log de diagnóstico e breadcrumb de navegação com a URL e os tokens. Nada no desenho desliga ou intercepta esse caminho, e R7a exige que o link vá ao ProviderReturns antes da guarda de rotas. | Especificar como o link `runmind://oauth/callback` é impedido de chegar ao roteador: desligar o deep link padrão do Flutter, ou fazer o `redirect` do go_router absorver essa URI sem registrar. Garantir `debugLogDiagnostics` desligado e que `errorBuilder` e o observador de navegação do Sentry não exibam a URL. Cobrir com teste de arranque a frio. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/performance-design.md > Tempos limite e repetição | "30 s (conexão, envio e resposta somados)" não corresponde ao dio: `connectTimeout`, `sendTimeout` e `receiveTimeout` são por fase, e o de recebimento mede inatividade, não o total. Uma resposta lenta mas contínua passa de 30 s ou 120 s sem estourar. NFR4.4 pede que a chamada termine com `timeout`. | Definir o prazo total (por exemplo, `Future.timeout` ou um `CancelToken` com temporizador) além dos tempos por fase, e testar com resposta gotejando. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/logical-components.md > ProviderReturns | Nenhum componente responde pelos 5 minutos do fluxo pendente. R9 e NFR2.5 pedem apagar o fluxo e devolver o botão a `pronto` com a faixa de erro. Custom Tabs e ASWebAuthenticationSession não expiram por si. Também não há tratamento para falha de leitura do `SecureStore` no arranque (hoje "trata como sem sessão"), que pode deslogar o corredor sem apagar nada. | Dizer que o ProviderReturns mantém um temporizador de expiração (e confere `expiresAt` ao voltar ao primeiro plano). Dizer que falha de leitura não apaga tokens e faz uma nova tentativa antes de ir à L1. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/security-design.md > Segredos no código | O alcance de `check_secrets.sh` é impreciso: "arquivos `env/*.json` com valores de produção" não tem regra verificável. A string `client_secret` pode aparecer em código legítimo sem valor, o que dá falso positivo. O desenho diz que roda "em cada unidade", mas o comando de verificação aprovado no planejamento é só Flutter (analyze, test, cobertura), e as unidades U3, U4 e U5 não ficam no mesmo repositório. | Listar as regras do script (padrões, exceções, arquivos de exemplo permitidos). Dizer em qual repositório o script roda e como o Build and Test das unidades que não são Flutter o chama, ou restringir a promessa às unidades Flutter. | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/nfr-design/performance-design.md > Renovação única | Os casos de teste dos dois reparos (refresh que termina depois de `clear()`, e 401 tardio com 10 × 401 espalhados no tempo) não estão nomeados. Só existe o teste de 10 × 401 simultâneos de NFR4.1. | Acrescentar os dois casos à lista de testes da Session, para a geração de código não os esquecer. | New |

> R-01 Reviewer note: O cliente de refresh leva o `CancelToken` da sessão e a Session só grava o resultado se o número da sessão ainda for o atual; refresh tardio é descartado sem gravar (performance-design.md > Renovação única).

> R-02 Reviewer note: Cada chamada guarda o access token enviado; se o atual já é outro, só repete, sem novo refresh. 401 tardio não abre segundo refresh.

> R-03 Reviewer note: Sentry passou a lista de permissão: mensagens de exceção e `DioException` saneadas, breadcrumbs só de navegação, `runmind://` descartado, rede de segurança por padrão de texto, `userId` e texto do chat removidos.

> R-04 Reviewer note: Deep link automático do Flutter desligado no iOS e no Android; o roteador não tem rota `oauth/callback`, e o link só entra pelo ProviderReturns.

> R-05 Reviewer note: Prazo total definido por temporizador do NetworkCore em volta da chamada, além dos tempos por fase do dio.

> R-06 Reviewer note: O temporizador de 5 min fica com o ProviderReturns (reagendado no arranque); falha de leitura do `SecureStore` tenta de novo e vai à L1 sem apagar nada.

> R-07 Reviewer note: Regras de `check_secrets.sh` listadas e o alcance é dito: roda no Build and Test, fora da verificação de cada unidade.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| none declared | n/a | Nenhuma ferramenta de validação declarada para esta etapa. |

### Summary

Os sete achados abertos estão corrigidos no desenho, sem Crítico e sem Major abertos. Resta um Minor: nomear os testes dos reparos de R-01 e R-02.
