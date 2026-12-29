# Verificação de fronteira: Construction → Operation

Data: 28/dez/2026. Intent `261227-reverse-eng-runmid-app-n`, escopo `mvp`.

## Veredito

**PASS com ressalvas registradas.** A transição pode seguir. Toda ressalva abaixo é pendência conhecida e aceita pelo usuário, ou é só de formato de artefato.

## Conferências

| Conferência | Resultado | Evidência |
|---|---|---|
| Todas as unidades construídas e testadas | OK: 13 de 14 construídas; a u11 está adiada por decisão do usuário (28/dez/2026: "não vamos ter no app flutter"), com todos os IDs `Deferred` | `construction/*/code-generation/code-summary.md`; `build-and-test/test-results.md` |
| Revisões de Code Generation sem achado não resolvido de severidade Critical/Major | OK: todas as unidades têm veredito READY; os dois Major históricos (u1 R-01 e u3 R-01) estão resolvidos no código; os Minor ficam como riscos conhecidos | `construction/*/code-generation/reviews/review-01.md`; `build-and-test/build-and-test-summary.md` |
| Gate cross-unit de FR/NFR/AC | OK na conferência manual: nenhum requisito do escopo ficou sem código. O sensor de rastreabilidade deu `pass: false` só por formato (campo `target` com vários arquivos em prosa). O único caminho realmente desatualizado, u1 `AC4.1.3`, já foi corrigido | `build-and-test/cross-unit-traceability.md` §Veredito |
| Gates de CI aplicam os comandos de Build and Test | OK. Flutter: `make release-build` roda `release-check` (analyze, testes e piso de 60%) e só aceita tag em `main` limpa. `runmid-api`: o CI roda com Postgres e piso de 80% em `appleauth` e `storepurchase`. Web: lint no `deploy.yml` e smoke pós-deploy do `/.well-known` | `construction/ci-pipeline/quality-gates.md` |

## Ressalvas (aceitas)

- `Deferred` e `Unverified`, aceitos pelo usuário como pendência:
  - u11 inteira;
  - política de privacidade (AC12.1.2, NFR3.1, NFR3.2), adiada para antes do envio às lojas;
  - carga da u4 (NFR9.9, NFR9.10): "Aceitar como pendência";
  - medições em aparelho (NFR9.1, NFR9.2, NFR9.3, NFR4.7);
  - `make scan-binary` no AAB e IPA reais;
  - UAT do `/.well-known` em produção.
- Formato dos `traceability.json`: falta deixar um caminho por entrada para o sensor passar. É limpeza de artefato, sem impacto em produto.
- Ações do mantenedor antes do primeiro push ou deploy:
  - criar os secrets;
  - rodar `make apple-config`, `make store-config` e o `gcloud run services update` do `/.well-known`;
  - conferir que `NEXT_PUBLIC_STRAVA_CLIENT_ID` vale 165299 no GitHub.
