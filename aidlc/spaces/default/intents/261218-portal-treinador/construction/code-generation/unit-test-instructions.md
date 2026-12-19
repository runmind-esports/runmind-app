# Unit Test Instructions — Portal do Treinador (RunMind)

Estratégia: **Minimal** (express) — testes orientados a requisito, 1 por requisito, piso de
caminho feliz por componente. Metodologia: **test-after** (team-practices.md).

## Backend (Go, runmid-api)

- Framework: `go test` (built-in), já em uso no repo.
- Como rodar (escopado aos 4 pacotes novos, da raiz de `runmid-api`):
  ```
  go test ./internal/classification/... ./internal/groupmanagement/... ./internal/clinicaltriage/... ./internal/exceptionsqueue/...
  ```
- Cobertura esperada: 1 teste de caminho feliz por pacote (4 no mínimo), cobrindo FR2/FR3/FR4/FR5.
- Sem piso de cobertura de linha formal (express não adiciona o piso de 80% do mvp).
- Mocking: seguir o padrão já usado em `internal/coaching/usecases/rules_test.go` (stubs/fakes).

## Frontend (runmid-app)

- Sem framework de teste configurado no projeto (confirmado em code-quality-assessment.md) e
  o time decidiu não introduzir suíte nova nesta feature (team-practices.md — Testing Posture).
  Verificação é manual/UAT, registrada ao final da etapa de Build and Test.

## Assumptions & Open Questions

None.
