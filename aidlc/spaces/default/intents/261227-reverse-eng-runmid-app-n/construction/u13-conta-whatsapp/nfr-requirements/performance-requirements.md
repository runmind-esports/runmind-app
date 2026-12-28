# Requisitos de desempenho e confiabilidade — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec), fluxos 1 a 3, máquinas de estados e casos de borda; `construction/u13-conta-whatsapp/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 7 e "Erros, tempos limite e repetição".

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.8 | Trocar tema ou idioma muda a tela no quadro seguinte, sem reiniciar o app e sem chamada de rede; uma folha aberta também muda. Versão e build do rodapé vêm do pacote instalado, sem rede. | Teste de widget: troca de idioma com a W7 aberta e checagem do texto em EN no quadro seguinte; dublê de rede sem nenhuma chamada |
| NFR4.12 | Exclusão: em 401 `REAUTH_REQUIRED`, chama o `Reauthenticator` e repete o `DELETE` uma vez só; um segundo `REAUTH_REQUIRED` termina em "Não foi possível excluir agora"; com `false`, nada é enviado de novo e a W7 fica sem erro. | Teste de unidade do `DeleteAccountController` com os três casos, contando as chamadas ao `DELETE` |
| NFR4.13 | Um toque só: [ Excluir minha conta ] e [ Desvincular ] ficam desativados enquanto a chamada roda, e um segundo toque não manda outro `DELETE`. | Teste de widget com dois toques seguidos e contagem das chamadas |
| NFR4.14 | Toda chamada tem tempo limite de 30 s (U1), sem repetição automática além da de NFR4.12. Nenhum estado fica sem saída: falha na exclusão mantém a W7 com [ Tentar de novo ]; falha no `init-token`, no `GET` ou no `DELETE` do aparelho mostra erro com [ Tentar de novo ]. | Testes de widget de cada estado de erro, com `timeout`, `noConnection` e `server(500)` |
| NFR4.15 | Depois de 200 na exclusão, a sessão é encerrada (`ended(deleted)`) e a L3 aparece mesmo se uma chamada de outra unidade ainda estiver em curso: as chamadas em curso são canceladas pela U1. | Teste de unidade da sequência 200 → `signOut` → rota `accountDeleted` com uma chamada pendente simulada |

## O que não se aplica à U13

- **Listas de 500 itens e abertura a frio (NFR9):** a U13 não tem lista e não entra no arranque.
- **Carga no servidor:** os endpoints de conta e WhatsApp já existem e não mudam pela U13.
