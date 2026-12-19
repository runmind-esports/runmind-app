# Unit Story Map — Portal do Treinador (RunMind)

| Story | Units | Notes |
|---|---|---|
| US1.1 | U5 | Navegação + Dashboard (contador, grid de grupos); depende de U1–U4 para dados reais, mas quem constrói a tela é U5 |
| US1.2 | U1 | Classificação automática + fallback (AC1.2.3 usa a atribuição manual de U2, mas a história é sobre o comportamento de U1) |
| US1.3 | U2;U5 | Backend (plano-base, propagação retroativa) em U2; edição/visualização em U5 |
| US1.4 | U3;U5 | Backend (triagem, status, laudo) em U3; modal/UI em U5 |
| US1.5 | U4;U5 | Agregação em U4; lista/filtros em U5 |

Toda tela, controle e comando descrito em `mockups.md`/`interaction-spec.md` é coberto por
U5 (as 4 telas + navegação), com os dados vindos de U1–U4.

## Assumptions & Open Questions

None.
