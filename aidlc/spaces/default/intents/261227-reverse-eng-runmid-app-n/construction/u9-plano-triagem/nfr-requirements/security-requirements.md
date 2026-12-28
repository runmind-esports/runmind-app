# Requisitos de segurança — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec), Fluxos 2, 3, 5 e 6; `construction/u9-plano-triagem/functional-design/frontend-components.md` (frontend-components), `TriageController`, `TriageApi` e `PauseMarker`; `inception/domain-design/decisions.md`, ADR-006 (o texto do relato nunca vai para log, Sentry nem aparelho); `inception/requirements-analysis/requirements.md` (requirements), NFR2, NFR3 e NFR8; `construction/u1-esqueleto/nfr-requirements/security-requirements.md` (NFR2.2, NFR2.6, NFR8.1, que a U9 herda).

O relato de dor é dado de saúde do corredor (LGPD). A regra do ADR-006 é a principal desta unidade: o texto existe só na memória do app até o 201 e vai só para o servidor.

## Modelo de ameaças da U9

| Ativo | Ameaça | Requisito |
|---|---|---|
| Texto do relato de dor (`sinal`) | Gravado em disco, preferências, log, Sentry, breadcrumbs ou estado restaurado do sistema | NFR3.1, NFR3.2, NFR8.2 |
| Fato da pausa | Guardar mais do que o necessário (texto, id do caso, status) | NFR3.3 |
| Pausa de outra conta no mesmo aparelho | Uma conta vê a pausa de outra | NFR3.3 |
| Entradas (`semana`, `diaIndex`, tempo do teste, texto) | Valor fora do esperado chega ao backend | NFR2.7 |
| Aviso clínico | Some ou muda e o app parece dar atendimento clínico | NFR2.8 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR3.1 | O texto do relato fica só em memória, no `TriageController`. Não vai para disco, `Preferences`, `SecureStore`, cache, log local, `ErrorReporter`/Sentry nem breadcrumbs (ADR-006). No 201 o campo é limpo e a referência ao texto é descartada. App fechado com texto digitado: o texto se perde de propósito. | Teste de unidade do `TriageController` (texto limpo no 201, mantido na falha) com dublês de `Preferences`, `SecureStore` e `ErrorReporter` sem nenhuma escrita do texto de teste |
| NFR3.2 | O `TriageApi` marca a chamada como sensível: o `ApiClient` não registra nem anexa o corpo em nenhum caminho (sucesso, erro, tempo esgotado); o campo de texto não guarda o valor em estado restaurável do sistema (`restorationId` ausente) [assumption: o `ApiClient` da U1 já descarta corpo em erro, como diz frontend-components; o plano de código confere]. | Teste que captura log e eventos do `ErrorReporter` num relato com falha e com `timeout`: nenhum contém o texto de teste; revisão do plano de código |
| NFR3.3 | O `PauseMarker` guarda nas `Preferences` só `{semana, data do relato}`, ligado ao `sub`; nenhum texto, id do caso ou status. É apagado ao sair da conta, quando a semana exibida muda e quando a semana relida traz `ajustadoMotivo` a partir da data do relato. | Teste de unidade do `PauseMarker`: conteúdo gravado exato, troca de semana, readaptação, `signOut`, troca de `sub` |
| NFR2.7 | Entradas validadas antes de enviar: relato com 1 a 2.000 caracteres depois de aparar (vazio ou só espaços desativa "Enviar"); tempo do reteste entre 6 e 40 minutos; `skip` só com `semana` ≥ 1 e `diaIndex` de 0 a 6, e só para dia futuro não concluído, não pulado e não pausado. | Testes de unidade da validação nos limites (0, 1, 2.000, 2.001 caracteres; 5:59 e 40:01; `diaIndex` 7) |
| NFR2.8 | O aviso "A Runmind não presta atendimento clínico; isso não substitui avaliação médica." aparece sempre em G8 e no resultado (G10 e não grave), traduzido no ARB, sem opção de esconder. | Teste de widget de G8 e G10 com o texto do ARB |
| NFR8.2 | Falhas da U9 vão ao `ErrorReporter` com a variante do `ApiError`, o status e o caminho do endpoint, sem corpo e, na triagem, sem nenhum campo do relato. | Mesmo teste de NFR3.2, conferindo os campos presentes |

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| A pausa não aparece em outro aparelho | O backend não muda (C-T1); resposta Q1 do Functional Design | Quando o backend expuser o estado da triagem na semana |
| O texto se perde se o app fechar antes do 201 | É o preço do ADR-006: não guardar o texto em lugar nenhum | Não previsto |
