# Instruções de teste — U11 u11-atividades (ADIADA)

A U11 foi despriorizada pelo usuário em 28/dez/2026 e não tem código nem testes próprios. Para verificar que o código parcial foi desfeito sem quebrar nada, rode em `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`:

```bash
make codegen
flutter analyze
flutter test --coverage
./scripts/check_coverage.sh 60
grep -rn "features/training" lib test || echo "sem referências à feature training"
```

O resultado esperado:
- `flutter analyze` não mostra nenhum aviso;
- todos os testes passam;
- a cobertura de linhas fica em 60% ou mais;
- o `grep` não encontra nada.
