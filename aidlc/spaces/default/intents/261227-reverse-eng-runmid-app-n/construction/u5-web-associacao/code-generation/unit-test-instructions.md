# Instruções de teste — U5 u5-web-associacao

## Ferramentas

Não há framework de teste. A prática do time para a web é verificação manual, com UAT por fase.

## Comandos desta unidade (rodam a partir da raiz do `runmid-app`)

1. Lint: `npm run lint`
2. Build: `npm run build`
3. UAT local:
   - em um terminal, sobe o servidor: `npm run start -- -p 3100`;
   - em outro, roda o roteiro: `bash scripts/uat-well-known.sh http://localhost:3100`.
4. UAT depois do deploy, feito pelo mantenedor: `bash scripts/uat-well-known.sh https://runmind.com.br`

## Cobertura

Não se aplica, porque a web não tem suíte automatizada. Os 9 itens do roteiro ficam registrados como UAT no `code-summary.md`.

## Dados

Os Team IDs e SHA-256 usados no teste local são fictícios e vêm do ambiente. Os valores reais são passados pelo mantenedor.
