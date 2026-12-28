# Especificação funcional — U13 u13-conta-whatsapp

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U13) e `unit-of-work-story-map.md`: a U13 entrega o idioma, o rodapé, os links legais e a exclusão da **US10.1** (AC10.1.2 a AC10.1.5) e a **US11.1** (AC11.1.1 e AC11.1.2), conforme `inception/user-stories/stories.md`;
- `inception/requirements-analysis/requirements.md`: FR10.1 a FR10.4, FR11.1 e FR11.2;
- `inception/contract-design/contract-summary.md`: contrato 6 (`ApiClient`, `AppPreferences`, rotas `account`, `accountDeleted`, `settingsIntegrations`) e contrato 7 (`Reauthenticator` da U2);
- `inception/refined-mockups/mockups.md`: W6 e W7 sobre S16 a S19; W8 sobre S2 a S5;
- a decisão registrada no Design Funcional da U3: a revogação na Apple fica no endpoint de exclusão que já existe. É uma mudança de backend fora das duas exceções da C-T1, escolhida pelo usuário;
- o backend atual: `runmid-api/internal/user` (`DELETE /users/me`, que exige login recente), `internal/whatsapp` (`POST /whatsapp/init-token`) e `internal/whatsappdevice` (`GET` e `DELETE /whatsapp/device`).

A U13 é uma unidade de tela (`ui`).

## Endpoints usados (conferidos no código em 27/dez/2026)

| Ação | Endpoint | Detalhes |
|---|---|---|
| Excluir conta | `DELETE /api/v1/users/me` | 200 `{status: deleted}`; 401 `REAUTH_REQUIRED` quando o último login interativo tem mais de 5 min |
| Token do WhatsApp | `POST /api/v1/whatsapp/init-token` | 200 com `walink` (`https://wa.me/<número>?text=runmid-init-<token>`) |
| Aparelho vinculado | `GET /api/v1/whatsapp/device` | o aparelho, ou nenhum |
| Desvincular | `DELETE /api/v1/whatsapp/device` | 401 `REAUTH_REQUIRED` fora da janela de 5 min |

**Revogação na Apple, que depende do backend.** Pela decisão registrada na U3, o `DELETE /users/me` passa a aceitar um corpo opcional `{appleAuthorizationCode}`. Quando vem, o servidor revoga o acesso na Apple antes de apagar a conta. Essa mudança no `runmid-api` não pertence a esta unidade de tela: ela entra no plano de código da U3, a unidade de serviço da Apple. A U13 só envia o campo.

## Fluxo 1 — Aba Conta (W6; AC10.1.2, AC10.1.3, AC10.1.4)

1. **Topo.** Foto e nome vêm do perfil do JWT (`username`, e `email` quando existe). O provedor do último login é lido da `Session`.
2. **Tema.** Opções Sistema, Claro e Escuro. **Idioma:** Português e English. Os dois gravam na `AppPreferences` da U1 e mudam a tela na hora, sem reiniciar. Os textos do servidor continuam em português (AC10.1.2).
3. **Links.** Privacidade, Termos e Exclusão de dados abrem `https://runmind.com.br/privacidade`, `/termos` e `/exclusao-de-dados` no navegador do app, não no externo (AC10.1.4).
4. **Rodapé.** "Versão <versão> (<build>)", lido do pacote instalado (AC10.1.3).
5. **Sair.** A ação de Sair da U2 também fica aqui.

## Fluxo 2 — Excluir conta (W7, AC10.1.5)

1. O corredor toca em "Excluir conta" e abre a W7.
2. **A W7 diz o que será apagado:** perfil, plano, conversas, integrações e aparelho do WhatsApp. Também avisa: "A assinatura feita na App Store ou no Google Play não é cancelada sozinha. Cancele na loja." Os botões são [ Excluir minha conta ] e [ Cancelar ].
3. **[ Cancelar ]:** nada acontece, e o corredor volta à Conta.
4. **[ Excluir minha conta ]:** chama `DELETE /users/me`. Se o último login foi com a Apple neste aparelho e há um `authorizationCode` de menos de 5 minutos (da reautenticação do passo 5), ele vai no corpo como `appleAuthorizationCode`.
5. **401 `REAUTH_REQUIRED`:**
   - o app chama o `Reauthenticator` da U2;
   - com `true`, repete a exclusão uma vez;
   - com `false`, a exclusão não acontece e o corredor fica na W7, sem erro;
   - se o login novo for com a Apple, o `authorizationCode` desse login vai na repetição.
6. **200:** a `Session` é encerrada e o armazenamento seguro é limpo. O app vai para a L3 "Conta excluída", com o botão [ Voltar ao início ], que leva ao L1.
7. **Falha** (rede, 5xx, 30 s): a W7 continua aberta, com "Não foi possível excluir agora" e [ Tentar de novo ].

## Fluxo 3 — WhatsApp (W8; AC11.1.1, AC11.1.2)

1. **Cartão.** Fica na aba Integrações, abaixo dos cartões da U6.
2. **Sem aparelho vinculado:** CTA "Falar com o coach no WhatsApp". O toque chama `init-token`.
   - Com 200, abre o `walink` fora do app (no WhatsApp ou no navegador).
   - Com falha, mostra o erro com [ Tentar de novo ] (AC11.1.1).
3. **Com aparelho vinculado** (`GET /whatsapp/device`): mostra o número mascarado e a data do vínculo, um por conta (AC11.1.2).
4. **Desvincular:**
   - `ConfirmDialog` "Desvincular este aparelho?", e depois `DELETE /whatsapp/device`;
   - com 401 `REAUTH_REQUIRED`, segue a mesma regra do Fluxo 2, passo 5;
   - com 2xx, o cartão volta ao CTA;
   - com falha, mostra a faixa de erro com [ Tentar de novo ].

## Máquinas de estados

| Tela | Estados |
|---|---|
| Exclusão | `confirmando` → `excluindo` → `reautenticando` → `excluindo` (uma vez) → `excluída` (L3); `falhou` volta a `confirmando` com erro; cancelar a reautenticação volta a `confirmando` |
| Cartão do WhatsApp | `carregando` → `semAparelho` / `vinculado` / `falhou`; `abrindo` (token); `desvinculando` → `reautenticando` → `desvinculando` → `semAparelho` |

```mermaid
stateDiagram-v2
  [*] --> Confirmando
  Confirmando --> Excluindo: Excluir minha conta
  Excluindo --> Excluida: 200
  Excluindo --> Reautenticando: 401 REAUTH_REQUIRED
  Reautenticando --> Excluindo: true (uma vez)
  Reautenticando --> Confirmando: false
  Excluindo --> Confirmando: falha, com Tentar de novo
  Excluida --> [*]
```
<!-- Text fallback: a exclusão começa na confirmação; exclui; 200 termina em Conta excluída; 401 REAUTH_REQUIRED pede login novo e repete uma vez; cancelar o login volta à confirmação; falha volta à confirmação com Tentar de novo. -->

## Casos de borda

| Caso | Comportamento |
|---|---|
| Segundo `REAUTH_REQUIRED` depois do login novo | não repete outra vez; "Não foi possível excluir agora" |
| Login novo com outra conta | o `Reauthenticator` devolve `false` (U2) e nada é excluído |
| Conta de Apple sem `authorizationCode` recente | a exclusão segue sem o campo; a revogação fica com o servidor, pela regra da U3 |
| Idioma trocado com uma folha aberta | a folha muda de idioma na hora |
| Sem perfil com foto | iniciais no círculo |
| Fonte em 200% | as opções quebram em linhas; os botões continuam visíveis |

## Fora do escopo

- A casca com as quatro abas (AC10.1.1), da U1.
- O Sair, que é da U2 e só aparece aqui.
- O código de revogação na Apple no servidor, que fica com a U3.

## Rastreio

| Critério | Onde está coberto |
|---|---|
| AC10.1.2 | Fluxo 1, passo 2 |
| AC10.1.3 | Fluxo 1, passo 4 |
| AC10.1.4 | Fluxo 1, passo 3 |
| AC10.1.5 | Fluxo 2 |
| AC11.1.1 | Fluxo 3, passo 2 |
| AC11.1.2 | Fluxo 3, passos 3 e 4 |
