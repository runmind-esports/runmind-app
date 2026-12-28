# Perguntas — NFR Design da U1 (u1-esqueleto)

Os requisitos de segurança e desempenho da U1 estão em `nfr-requirements/`. Ficam dois pontos de desenho que a revisão anterior levantou e que mudam o que o app faz.

## Q1. [Segurança] Como o Android fica fora do backup em relação aos tokens?

NFR2.1 diz que os tokens não vão para o backup do aparelho. No Android isso se decide na configuração do app.

A. Desligar o backup do app inteiro (`allowBackup="false"` e regras de extração vazias); tema e idioma voltam ao padrão depois de restaurar o aparelho
B. Manter o backup ligado e excluir só os arquivos do armazenamento seguro; tema e idioma voltam com o backup
X. Other (please specify)

[Answer]: A. Desligar o backup do app inteiro (`allowBackup="false"` e regras de extração vazias)

## Q2. [Segurança] Quando o código passa pela busca de segredos (`client_secret`, chaves privadas)?

Hoje a busca no binário só existe na U14, antes do envio às lojas.

A. Desde a U1: um script `scripts/check_secrets.sh` procura segredos no código e na configuração, e roda no Build and Test de cada unidade; a busca no APK/IPA continua na U14
B. Só na U14, como está
X. Other (please specify)

[Answer]: A. Desde a U1: `scripts/check_secrets.sh` no código e na configuração, no Build and Test de cada unidade; a busca no APK/IPA continua na U14

## Consolidated Summary Confirmation

- Android com o backup do app desligado (`allowBackup="false"` e regras de extração vazias); tema e idioma voltam ao padrão depois de restaurar o aparelho [Q1].
- `scripts/check_secrets.sh` procura segredos no código e na configuração desde a U1 e roda no Build and Test de cada unidade; a busca no APK/IPA segue na U14 [Q2].

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
