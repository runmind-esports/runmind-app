# Especificação funcional — U3 u3-api-apple

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U3) e `unit-of-work-story-map.md`: a U3 entrega a parte de servidor da **US2.1** (`inception/user-stories/stories.md`), o critério **AC2.1.3**;
- `inception/contract-design/contract-summary.md`: contrato 1;
- `inception/domain-design/components.md`: bloco Login;
- `inception/requirements-analysis/requirements.md`: FR2.4, C-T1, C-T3 e C-O2;
- `entities.md` e `rules.md` desta etapa;
- respostas Q1–Q3 de `functional-design-questions.md`.

## O que a unidade entrega

O `POST /api/v1/auth/apple` no `runmid-api`, a primeira das duas exceções de backend (C-T1). O app (U2) manda o que a Apple entrega no iOS, e o servidor responde com os mesmos tokens que os outros logins devolvem.

- **Na US2.1:** a U3 cuida só da parte de servidor de AC2.1.3. Os outros critérios da história ficam com a U1 e a U2 (`unit-of-work-story-map.md`).
- **Deploy:** sai no Cloud Run antes da janela de rollout das lojas (C-O2). Durante a janela não há deploy de backend (`project.md`, Forbidden).

## Fluxo 1 — Entrar com a Apple

1. O app chama `POST /api/v1/auth/apple` com `{identityToken, authorizationCode, nonce, givenName?, familyName?}`.
2. **Campos.** O servidor confere se os campos obrigatórios estão presentes (BR1.1). Se faltar algum, responde 400 `INVALID_INPUT`.
3. **Cabeçalho do token.** O servidor lê `kid` e `alg` do cabeçalho do `identityToken`. Se o `alg` não for RS256, responde 401 (BR1.2).
4. **Chave.** O servidor pega a chave pública desse `kid` nas chaves da Apple em memória. Se não houver ou se as chaves tiverem mais de 24 h, busca de novo, uma vez, com limite de 5 s (BR1.2).
   - Busca falhou e não há chave que sirva: 503 `APPLE_UNAVAILABLE` (BR1.3).
   - `kid` continua desconhecido: 401 `INVALID_APPLE_TOKEN`.
5. **Assinatura.** Se não conferir, responde 401 (BR1.2).
6. **Claims.** O servidor confere `iss`, `aud`, `exp` (com 60 s de tolerância) e `sub` (BR1.4). Qualquer falha dá 401.
7. **Nonce.** O servidor confere se o `nonce` do token é o SHA-256 do `nonce` cru (BR1.5). Se não for, responde 401.
8. **Conta.** O servidor resolve a conta (Fluxo 2).
9. **Resposta.** O servidor gera os tokens e responde 200 com `AuthResponse` (BR3.1).
10. **Nada guardado.** O `identityToken`, o `authorizationCode` e o `nonce` são descartados. Os logs registram só o resultado (BR3.2, BR3.3).

## Fluxo 2 — Resolver a conta

1. Procura `User` com `apple_user_id = sub`. Se achar, entra nessa conta (BR2.1).
2. Se não achou, procura pelo e-mail. Isso só acontece se o token tiver `email`, com `email_verified` verdadeiro, `is_private_email` diferente de verdadeiro e o e-mail fora de `@privaterelay.appleid.com`:
   - procura `User` com esse e-mail, sem diferença de maiúsculas;
   - se achar e a conta não tiver outro `apple_user_id`, grava `apple_user_id = sub` nela e entra (BR2.2).
3. Se ainda não achou, cria `User` com `apple_user_id = sub`, `username = apple_<8>`, o e-mail verificado e os nomes recebidos (BR2.3).
4. Se a gravação dos passos 2 ou 3 falhar porque o `sub` já existe (pedido simultâneo), relê pelo `sub` e entra na conta achada (BR2.4).

```mermaid
flowchart TD
  A["POST /api/v1/auth/apple"] --> B{"Campos presentes?"}
  B -- "não" --> E400["400 INVALID_INPUT"]
  B -- "sim" --> C{"Chave da Apple disponível?"}
  C -- "não, Apple fora do ar" --> E503["503 APPLE_UNAVAILABLE"]
  C -- "sim" --> D{"Assinatura, iss, aud, exp, sub e nonce conferem?"}
  D -- "não" --> E401["401 INVALID_APPLE_TOKEN"]
  D -- "sim" --> F{"Conta com apple_user_id = sub?"}
  F -- "sim" --> OK["200 AuthResponse"]
  F -- "não" --> G{"E-mail verificado, não privado, de conta existente?"}
  G -- "sim" --> H["Grava apple_user_id na conta"] --> OK
  G -- "não" --> I["Cria conta apple_..."] --> OK
```
<!-- Text fallback: o pedido passa por campos (400), chave da Apple (503), conferência do token (401); depois a conta é achada pelo sub, ou pelo e-mail verificado não privado, ou criada; a saída é 200 com os tokens. -->

## Máquina de estados

A U3 não tem entidade com ciclo de vida próprio. O único estado que muda é o `apple_user_id` da conta: de vazio para o `sub`, uma única vez, nunca de volta e nunca para outro valor (BR2.1, BR2.2).

| De | Evento | Para |
|---|---|---|
| `apple_user_id` vazio | primeiro login Apple que junta (BR2.2) ou cria (BR2.3) a conta | `apple_user_id = sub` |
| `apple_user_id = sub` | qualquer login Apple | sem mudança |

A exclusão da conta é da U13. Ela pede um login novo, revoga o acesso na Apple com o `authorizationCode` desse login e apaga a conta com o campo [Q3].

## Erros e casos de borda

| Caso | Resposta | Regra |
|---|---|---|
| Campo obrigatório faltando ou vazio | 400 `INVALID_INPUT` | BR1.1 |
| `alg` diferente de RS256, `kid` desconhecido ou assinatura errada | 401 `INVALID_APPLE_TOKEN` | BR1.2 |
| Chaves da Apple fora do ar e nenhuma em memória | 503 `APPLE_UNAVAILABLE` | BR1.3 |
| Chaves da Apple fora do ar, mas o `kid` está em memória | segue normalmente | BR1.3 |
| Token de outro app (`aud`) ou vencido | 401 `INVALID_APPLE_TOKEN` | BR1.4 |
| Nonce não confere (token reaproveitado) | 401 `INVALID_APPLE_TOKEN` | BR1.5 |
| `givenName`/`familyName` num login seguinte, de conta já existente | ignorados | BR2.1 |
| E-mail de retransmissão privada igual a um e-mail cadastrado | não junta; cria conta nova | BR2.2 |
| E-mail não verificado | não junta e não grava o e-mail | BR2.2, BR2.3 |
| A conta do e-mail já tem outro `apple_user_id` | não junta; cria conta nova | BR2.2 |
| Dois pedidos simultâneos com o mesmo `sub` novo | uma conta só | BR2.4 |
| `username` `apple_<8>` já usado | sufixo numérico | BR2.3 |
| Falha ao gerar tokens ou erro de banco | 500, com log sem dado pessoal | BR3.1, BR3.3 |

O app (U2) trata 401 com a tela L6. Em 503 ou depois de 30 s sem resposta, mostra L6 com "Tentar de novo", sem repetir sozinho (contrato 1).

## Visões derivadas

### Entidades (derivado de `entities.md`)

```mermaid
erDiagram
  User {
    string id
    string username
    string email
    string first_name
    string last_name
    string apple_user_id "novo, unico, opcional"
  }
  AppleIdentityClaims {
    string sub
    string aud
    string nonce
    string email
  }
  AppleIdentityClaims ||--o| User : "sub = apple_user_id"
```
<!-- Text fallback: User ganha apple_user_id; os claims da Apple, conferidos e não guardados, apontam para no máximo uma conta pelo sub. -->

### Regras (derivado de `rules.md`)

- **Conferência:** BR1.1 a BR1.5 (campos, assinatura, Apple fora do ar, claims e nonce).
- **Conta:** BR2.1 a BR2.4 (pelo `sub`, pelo e-mail verificado não privado, conta nova e simultaneidade).
- **Resposta e guarda:** BR3.1 a BR3.4 (tokens iguais aos outros logins, só o `sub` guardado, logs sem dados pessoais, rota pública com configuração fora do código).

## Fora do escopo da U3

- A tela e o botão da Apple, o `nonce` e a tela L6: ficam com a U2.
- A revogação na Apple e a exclusão da conta: ficam com a U13 [Q3].
- Qualquer outra mudança no backend (C-T1).
