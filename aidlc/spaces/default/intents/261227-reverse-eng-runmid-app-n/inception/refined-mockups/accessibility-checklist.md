# Checklist de acessibilidade

Nível decidido (Q2 e Q5):
- **Verificação:** básica. Testes de widget checam o contraste de 4.5:1 no texto e as áreas de toque de pelo menos 48dp. Não há teste com VoiceOver nem TalkBack.
- **Desenho:** os mockups já trazem rótulo de leitor de tela em todo botão, estados que nunca dependem só de cor e layout que aguenta a fonte do sistema em 200%. Custa pouco no desenho e mantém o NFR10 e o AC1.2.4 de pé.
- **Ressalva:** o AC1.2.4 fala de "leitor de tela ligado". Sem teste com leitor de tela, essa parte só é verificada pela presença dos rótulos nos testes de widget, não pela leitura real em um aparelho.

## Itens

| # | Item | Onde | Verificado por | Ref. |
|---|------|------|----------------|------|
| A1 | Texto com contraste de pelo menos 4.5:1 nos dois temas | Todas as telas | Teste de widget com `textContrastGuideline` | NFR10, `design-system-mapping.md` |
| A2 | Os três pares que não passam no tema claro foram ajustados | Texto secundário, verde como texto, vermelho de erro | Teste de widget (A1) | `design-system-mapping.md` |
| A3 | Áreas de toque de pelo menos 48×48dp | Botões, itens de lista, dias da W10, chips | `androidTapTargetGuideline` e `iOSTapTargetGuideline` | NFR10 |
| A4 | Todo botão e ícone tocável tem rótulo (`Semantics` / `tooltip`) | Todas as telas; ícones de voltar, menu e enviar | `labeledTapTargetGuideline` | AC1.2.4 |
| A5 | Nenhum estado depende só de cor: ícone e texto juntos | W2, W8, W4, G10, anexo com falha, plano atual na W3 | Revisão do desenho; teste de widget que procura o texto do estado | AC1.2.4 |
| A6 | Fonte do sistema em 200% não corta nenhuma ação | Todas as telas, com atenção a W3, W6 e L1 | Teste de widget com `textScaler` 2.0 e `tester.takeException()` sem overflow | AC1.2.4 |
| A7 | Título da tela marcado como cabeçalho (`Semantics(header: true)`) | Todas as telas | Revisão de código | wireframes (linha de a11y de cada tela) |
| A8 | O foco inicial dos diálogos vai para a opção segura ou para a principal, conforme a tela | W7 em Cancelar; W13 em Conectar; W4 no botão principal | Teste de widget | wireframes |
| A9 | Valores de barras e gráficos também em texto | W5 ("62 de 100"), zonas de FC na W11 | Teste de widget | wireframes |
| A10 | O movimento reduzido do sistema desliga as animações | Transições, shimmer, `check-pop` | Teste de widget com `disableAnimations` | `design-system-mapping.md` |
| A11 | Mensagens de erro e de "enviando" são anunciadas (`liveRegion`) | Faixas de erro, chat enviando | Revisão de código | US4.1 |
| A12 | Textos de interface vêm dos ARB PT-BR/EN, rótulos de leitor de tela incluídos | Todas as telas | Teste que procura chaves ARB faltando | AC1.2.3 |

## Fora do escopo desta versão

- Teste manual com VoiceOver e TalkBack (Q2, resposta C).
- Ordem de leitura conferida com leitor de tela em aparelho real.
- Tablet, paisagem e teclado externo.
