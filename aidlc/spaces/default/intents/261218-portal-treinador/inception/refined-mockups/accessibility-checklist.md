# Accessibility Checklist — Portal do Treinador (RunMind)

Alvo: WCAG 2.1 AA (confirmado em rough-mockups, sem requisito adicional).

- [x] Contraste de texto normal ≥ 4.5:1; UI/badges ≥ 3:1 — nenhum status (grupo, urgência,
  classificação automática/manual) comunicado só por cor; sempre ícone + texto.
- [x] Navegação por teclado: GroupCard é `<button>` nativo (Enter/Space ativa); modais (plano,
  triagem) usam Radix `Dialog` com foco preso e Escape para fechar, foco retorna ao elemento
  que abriu o modal.
- [x] `aria-live="polite"` no ExceptionsCounter para anunciar mudanças de contagem sem
  interromper o leitor de tela.
- [x] Hierarquia de heading: `h1` por página (Dashboard, Detalhe do Grupo, Triagem, Fila),
  landmarks `header`/`nav`/`main` consistentes em todas as 4 telas.
- [x] Labels visíveis em todo campo de formulário (plano-base, laudo médico) — nunca apenas
  placeholder.
- [x] Mensagens de erro (banner, falha de classificação automática) identificam o que
  aconteceu e a ação de recuperação, nunca um código bruto.
- [x] Skeleton screens (loading) não disparam `aria-live`; apenas o conteúdo final é anunciado.
- [ ] Teste de leitor de tela (VoiceOver/NVDA) e zoom 200%/400% — não executado nesta etapa de
  design; recomendado antes do Build and Test desta feature.

## Assumptions & Open Questions

- O teste real com leitor de tela e zoom fica para a fase de Build and Test (NFR1/accessibility
  não tem meta numérica própria nesta intent — ver requirements.md NFR1).
