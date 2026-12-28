# Entidades — U3 u3-api-apple

Fontes:
- `inception/contract-design/contract-summary.md`: contrato 1, `POST /api/v1/auth/apple`;
- `inception/units-generation/unit-of-work.md`: seção U3;
- `inception/requirements-analysis/requirements.md`: FR2.4, C-T1 e C-T3;
- respostas Q1–Q3 de `functional-design-questions.md`.

A U3 não cria entidade de domínio nova. Ela acrescenta um campo à conta que já existe e define o que sai do `identityToken` da Apple. Esse token é lido, conferido e descartado; nada dele é guardado além do `sub` [Q1, Q3].

```yaml
entities:
  - name: User
    description: >
      Conta do RunMind que já existe no runmid-api (a mesma que Google, Strava e Garmin usam).
      A U3 só acrescenta o campo apple_user_id.
    existing: true
    attributes:
      - name: apple_user_id
        type: string
        required: false
        unique: true
        description: O `sub` do identityToken da Apple, estável por app e por pessoa.
        constraints: [vazio para contas sem Apple; nunca muda depois de gravado]
        source: Q1 (A)
      - name: email
        type: string
        required: false
        existing: true
        description: >
          Já existe. Numa conta criada pela Apple, recebe o e-mail do token quando ele vem
          verificado, inclusive o de retransmissão privada.
      - name: first_name
        type: string
        required: false
        existing: true
        description: Já existe. Preenchido com givenName só quando a conta é criada e o campo veio.
      - name: last_name
        type: string
        required: false
        existing: true
        description: Já existe. Preenchido com familyName só quando a conta é criada e o campo veio.
      - name: username
        type: string
        required: true
        unique: true
        existing: true
        description: >
          Já existe. Numa conta criada pela Apple, é `apple_` seguido dos 8 primeiros caracteres
          alfanuméricos do sub, como o Garmin já faz (`garmin_` + 8).
    relationships: []

  - name: AppleSignInRequest
    description: Corpo de POST /api/v1/auth/apple (contrato 1). Não é persistido.
    value_object: true
    attributes:
      - {name: identityToken, type: string, required: true, description: JWT assinado pela Apple}
      - {name: authorizationCode, type: string, required: true, description: "recebido e não usado na U3 [Q3]; o contrato o mantém para não mudar o app depois"}
      - {name: nonce, type: string, required: true, description: valor cru; o SHA-256 dele foi enviado à Apple}
      - {name: givenName, type: string, required: false, description: só vem no primeiro login}
      - {name: familyName, type: string, required: false}

  - name: AppleIdentityClaims
    description: O que o runmid-api lê do identityToken depois de conferir a assinatura. Não é persistido.
    value_object: true
    attributes:
      - {name: sub, type: string, required: true}
      - {name: iss, type: string, required: true, allowed_values: ["https://appleid.apple.com"]}
      - {name: aud, type: string, required: true, description: bundle ID do app; aceitos com.br.runmind.app e com.br.runmind.app.staging}
      - {name: exp, type: timestamp, required: true}
      - {name: nonce, type: string, required: true, description: SHA-256 em hexadecimal do nonce cru}
      - {name: email, type: string, required: false}
      - {name: email_verified, type: boolean, required: false, description: "a Apple manda como booleano ou como texto \"true\"/\"false\""}
      - {name: is_private_email, type: boolean, required: false, description: verdadeiro para @privaterelay.appleid.com}

  - name: AuthResponse
    description: >
      Resposta 200 do contrato 1. É o mesmo formato dos logins de Strava e Garmin; os tokens são
      os mesmos que esses logins já geram.
    value_object: true
    existing: true
    attributes:
      - {name: accessToken, type: string, required: true, description: JWT de 24 h}
      - {name: refreshToken, type: string, required: true, description: 7 dias}
      - {name: expiresIn, type: integer, required: true, description: "86400"}
      - {name: tokenType, type: string, required: true, allowed_values: [Bearer]}
      - {name: user, type: object, required: true, description: "id, username, firstName, lastName, fullName"}

  - name: ApplePublicKeySet
    description: >
      As chaves públicas da Apple (JWKS em https://appleid.apple.com/auth/keys), guardadas em
      memória no processo. Não é persistido em banco.
    value_object: true
    attributes:
      - {name: keys, type: list, required: true, description: chaves por kid}
      - {name: fetched_at, type: timestamp, required: true}
```

## Resumo

- **User** é a conta que já existe. Ganha um único campo novo, `apple_user_id` (único, opcional), que é a mudança no banco [Q1]. Os outros campos (`email`, `first_name`, `last_name`, `username`) já existem e só são preenchidos quando a conta é criada pela Apple.
- **AppleSignInRequest** e **AuthResponse** são o pedido e a resposta do contrato 1. A resposta é igual à dos outros logins.
- **AppleIdentityClaims** é o conteúdo conferido do `identityToken`. O `sub` é o único dado que vai para o banco.
- **ApplePublicKeySet** são as chaves da Apple em memória, para conferir a assinatura sem buscar na Apple a cada login.
- Nada da Apple além do `sub` é guardado: nem o `identityToken`, nem o `authorizationCode`, nem um token de atualização da Apple [Q3].
