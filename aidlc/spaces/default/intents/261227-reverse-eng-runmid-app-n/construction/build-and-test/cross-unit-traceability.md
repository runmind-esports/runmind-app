# Rastreabilidade entre unidades — Build and Test

## Veredito

- **Verificação automática (`aidlc engine sensor-traceability --stage build-and-test`): FAIL** (`"pass": false`, 79 IDs não cobertos).
- **Conferência manual: nenhum requisito do escopo ficou sem código.** Quase toda a falha do sensor vem do formato do campo `target` nos `traceability.json`, que lista vários arquivos em prosa, e o sensor espera um caminho por entrada. Conferi o primeiro caminho de cada um dos 166 motivos, e o arquivo existe em 165. O único caminho realmente desatualizado é u1 `AC4.1.3`: `lib/features/chat/chat_controller.dart` foi movido pela u8 para `lib/features/chat/presentation/chat_controller.dart`, e a u8 cobre `AC4.1.3` com o caminho novo.
- **Achado de Build and Test para o gate:** os 79 IDs não cobertos do sensor precisam ser mostrados. São FR3.x, FR4.x, FR6.x, FR7.x, FR8.x, FR10.x, FR11.x, FR12.x, os pais NFR1–NFR10 e os AC3.1.x, AC4.1.2–8, AC6.1.x, AC7.1.x, AC8.1.1/4/5, AC10.1.2–5, AC11.1.x e AC12.1.1–3. A correção identificável é só nos artefatos: deixar um caminho por entrada nos `traceability.json` e atualizar o `AC4.1.3` da u1. Ela não toca código, leva cerca de 30 min e não tem risco para o produto. Depois dela, só os Deferred abaixo ficam não cobertos.
- **Repasse sem construção (`handed_off`):** o sensor não listou nenhum. Todo `N/A` com destino em outra unidade (por exemplo u1 → u2, u8 e u13; u4 → u12; u5 → u2, u3, u6 e u14) tem `OK` na unidade de destino, como mostra a tabela.

## Origem dos dados

- Os `traceability.json` de 14 unidades em `construction/<u>/code-generation/`. São 203 IDs distintos: 170 OK, 7 N/A e 26 com pelo menos uma entrada Deferred.
- **Os IDs de NFR são locais de cada unidade:** cada `nfr-requirements/` numera seus próprios `NFR<n>.<m>`. Por isso a coluna de unidades vale mais que o ID sozinho. Por exemplo, o `NFR9.1` da u3 é a latência do `/auth/apple`, e o da u7 é a abertura a frio.
- **Arquivos-alvo por unidade:** app Flutter em `runmind-app-flutter/lib/{core,app,features/<feature>/{data,domain,presentation}}` (u1, u2, u6 a u10, u12, u13), `runmind-app-flutter/{scripts,store,android,ios}` (u14); `runmid-api/internal/appleauth/**` e `internal/shared/adapters` (u3); `runmid-api/internal/storepurchase/**` (u4); `runmid-app/src/app/well-known/**`, `next.config.js` e `scripts/uat-well-known.sh` (u5). O caminho de cada ID está no `traceability.json` da unidade.

## Deferred explícitos

| Item | IDs | Dono / quando | Motivo |
|---|---|---|---|
| **u11-atividades inteira** | FR7.1–FR7.3, AC7.1.1–AC7.1.3 e os NFR locais da u11 (NFR9.1–9.5, NFR4.1–4.4, NFR2.7–2.10, NFR8.2) | fora desta entrega | despriorizada pelo usuário em 28/dez/2026: Treino fora do app Flutter. A parte de core (`ApiError.providerNotConnected` e a regra do código antes do 401) ficou no app e está testada. |
| **Política de privacidade (web)** | AC12.1.2, NFR3.1 e NFR3.2 da u5 | mantenedor, antes do envio às lojas | edição adiada pelo usuário; o `store/release-checklist.md` ("Páginas legais no ar") bloqueia o envio sem ela |
| **Medições em aparelho** | u7 NFR9.1 (abertura a frio), u8 NFR9.2 (rolagem com 500 itens, `integration_test/conversation_list_scroll_perf_test.dart`), u2 NFR9.3 (retorno do login p95 ≤ 3 s em 4G), u2 NFR4.7 (App Links e Universal Links em iOS 15/atual e Android 9/atual) | rodada única em aparelho antes das lojas (`team.md`) | dependem de aparelho físico e, no caso do NFR4.7, da u5 no ar |
| **Carga do backend de compras** | u4 NFR9.9 (`/verify` 10/s) e u4 NFR9.10 (webhooks 20/s) | sem dono no plano (`performance-validation` está em SKIP) | teste de carga local não escrito na u4; fica `Unverified` (ver `test-results.md` §7) |

## N/A de escopo

| ID | Motivo |
|---|---|
| AC2.1.6 | aviso W14 de migração do Capacitor saiu no Domain Design (Q8, sem usuários a migrar) |
| AC8.1.2, AC8.1.3 | leitura de Saúde (Health Connect/HealthKit) fora da v1 (ADR-007); a u14 retirou o entitlement |
| AC12.1.4 | RevenueCat substituído por compras nativas (u4); o desligamento é operacional |
| u4 NFR9.11, NFR9.14, NFR9.16 | dimensionamento do Cloud Run sem mudança, crescimento de dados e cota da Play Developer API: conferências de operação, sem código |

## Cobertura por ID

Nesta tabela, "Consolidado" vale `OK` quando ao menos uma unidade construiu o ID e as outras entradas são `N/A` de repasse. Quando alguma entrada é Deferred, a coluna lista quais.

| ID | Consolidado | Unidades (status registrado na code-generation) |
|---|---|---|
| AC1.1.1 | OK | u1:OK |
| AC1.1.2 | OK | u1:OK |
| AC1.1.3 | OK | u1:OK |
| AC1.1.4 | OK | u1:OK |
| AC1.1.5 | OK | u1:OK |
| AC1.1.6 | OK | u1:OK |
| AC1.1.7 | OK | u1:OK |
| AC1.1.8 | OK | u1:OK |
| AC1.2.1 | OK | u1:OK |
| AC1.2.2 | OK | u1:OK |
| AC1.2.3 | OK | u1:OK |
| AC1.2.4 | OK | u1:OK |
| AC2.1.1 | OK | u1:N/A, u2:OK, u5:N/A |
| AC2.1.2 | OK | u1:OK, u2:OK, u5:OK |
| AC2.1.3 | OK | u1:N/A, u2:OK, u5:N/A |
| AC2.1.4 | OK | u1:N/A, u2:OK, u5:N/A |
| AC2.1.5 | OK | u1:OK, u2:OK, u5:N/A |
| AC2.1.6 | N/A | u1:N/A, u2:N/A, u5:N/A |
| AC2.1.7 | OK | u1:OK, u2:OK, u5:N/A |
| AC2.1.8 | OK | u1:N/A, u2:OK, u5:N/A |
| AC3.1.1 | OK | u7:OK |
| AC3.1.2 | OK | u7:OK |
| AC3.1.3 | OK | u7:OK |
| AC3.1.4 | OK | u7:OK |
| AC3.1.5 | OK | u7:OK |
| AC3.1.6 | OK | u7:OK |
| AC4.1.1 | OK | u1:OK |
| AC4.1.2 | OK | u1:N/A, u8:OK |
| AC4.1.3 | OK | u1:OK (caminho desatualizado), u8:OK |
| AC4.1.4 | OK | u1:N/A, u8:OK |
| AC4.1.5 | OK | u1:N/A, u8:OK |
| AC4.1.6 | OK | u1:N/A, u8:OK |
| AC4.1.7 | OK | u1:N/A, u8:OK |
| AC4.1.8 | OK | u1:N/A, u8:OK |
| AC5.1.1 | OK | u10:OK |
| AC5.1.2 | OK | u10:OK |
| AC5.1.3 | OK | u10:OK |
| AC6.1.1 | OK | u9:OK |
| AC6.1.2 | OK | u9:OK |
| AC6.1.3 | OK | u9:OK |
| AC6.1.4 | OK | u9:OK |
| AC6.1.5 | OK | u9:OK |
| AC7.1.1 | Deferred: u11 | u11:Deferred |
| AC7.1.2 | Deferred: u11 | u11:Deferred |
| AC7.1.3 | Deferred: u11 | u11:Deferred |
| AC8.1.1 | OK | u5:N/A, u6:OK |
| AC8.1.2 | N/A | u5:N/A, u6:N/A |
| AC8.1.3 | N/A | u5:N/A, u6:N/A |
| AC8.1.4 | OK | u5:N/A, u6:OK |
| AC8.1.5 | OK | u5:N/A, u6:OK |
| AC8.1.6 | OK | u5:OK, u6:N/A |
| AC9.1.1 | OK | u4:OK, u12:OK |
| AC9.1.2 | OK | u4:OK, u12:OK |
| AC9.1.3 | OK | u4:N/A, u12:OK |
| AC9.1.4 | OK | u4:OK, u12:OK |
| AC9.1.5 | OK | u4:N/A, u12:OK |
| AC9.1.6 | OK | u4:N/A, u12:OK |
| AC9.1.7 | OK | u4:N/A, u12:OK |
| AC10.1.1 | OK | u1:OK |
| AC10.1.2 | OK | u1:N/A, u13:OK |
| AC10.1.3 | OK | u1:N/A, u13:OK |
| AC10.1.4 | OK | u1:N/A, u13:OK |
| AC10.1.5 | OK | u1:N/A, u13:OK |
| AC11.1.1 | OK | u13:OK |
| AC11.1.2 | OK | u13:OK |
| AC12.1.1 | OK | u5:N/A, u14:OK |
| AC12.1.2 | Deferred: u5 (política) | u5:Deferred, u14:OK |
| AC12.1.3 | OK | u5:N/A, u14:OK |
| AC12.1.4 | N/A | u5:N/A |
| BR1.1 | OK | u3:OK, u4:OK |
| BR1.2 | OK | u3:OK, u4:OK |
| BR1.3 | OK | u3:OK, u4:OK |
| BR1.4 | OK | u3:OK |
| BR1.5 | OK | u3:OK |
| BR2.1 | OK | u3:OK, u4:OK |
| BR2.2 | OK | u3:OK, u4:OK |
| BR2.3 | OK | u3:OK, u4:OK |
| BR2.4 | OK | u3:OK, u4:OK |
| BR2.5 | OK | u4:OK |
| BR3.1 | OK | u3:OK, u4:OK |
| BR3.2 | OK | u3:OK, u4:OK |
| BR3.3 | OK | u3:OK, u4:OK |
| BR3.4 | OK | u3:OK |
| BR4.1 | OK | u4:OK |
| BR4.2 | OK | u4:OK |
| BR4.3 | OK | u4:OK |
| BR5.1 | OK | u4:OK |
| BR5.2 | OK | u4:OK |
| BR5.3 | OK | u4:OK |
| BR5.4 | OK | u4:OK |
| BR5.5 | OK | u4:OK |
| BR6.1 | OK | u4:OK |
| BR6.2 | OK | u4:OK |
| FR4.2 | OK | u8:OK |
| FR4.3 | OK | u8:OK |
| FR4.4 | OK | u8:OK |
| FR4.5 | OK | u8:OK |
| FR4.6 | OK | u8:OK |
| FR4.7 | OK | u8:OK |
| FR4.8 | OK | u8:OK |
| FR7.1 | Deferred: u11 | u11:Deferred |
| FR7.2 | Deferred: u11 | u11:Deferred |
| FR7.3 | Deferred: u11 | u11:Deferred |
| FR10.1 | OK | u13:OK |
| FR10.2 | OK | u13:OK |
| FR10.3 | OK | u13:OK |
| FR10.4 | OK | u13:OK |
| FR11.1 | OK | u13:OK |
| FR11.2 | OK | u13:OK |
| FR12.1 | OK | u14:OK |
| FR12.2 | OK | u14:OK |
| FR12.3 | OK | u14:OK |
| FR12.4 | OK | u14:OK |
| NFR1.2 | OK | u7:OK |
| NFR1.4 | OK | u13:OK |
| NFR1.5 | OK | u14:OK |
| NFR1.6 | OK | u14:OK |
| NFR2.1 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u5:OK, u6:OK, u7:N/A, u10:OK, u12:OK |
| NFR2.2 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u5:OK, u6:OK, u7:OK, u9:OK |
| NFR2.3 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u5:OK, u6:OK, u10:OK |
| NFR2.4 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u5:OK, u6:OK |
| NFR2.5 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u5:OK, u6:OK |
| NFR2.6 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u5:N/A, u6:OK, u7:OK, u9:OK, u12:OK |
| NFR2.7 | Deferred: u11 | u2:OK, u3:OK, u4:OK, u5:OK, u6:OK, u7:OK, u8:OK, u9:OK, u10:OK, u11:Deferred |
| NFR2.8 | Deferred: u11 | u2:OK, u3:OK, u4:OK, u7:OK, u8:OK, u9:OK, u10:OK, u11:Deferred |
| NFR2.9 | Deferred: u11 | u2:OK, u4:OK, u7:OK, u8:OK, u10:OK, u11:Deferred |
| NFR2.10 | Deferred: u11 | u2:OK, u4:OK, u7:OK, u8:OK, u10:OK, u11:Deferred |
| NFR2.11 | OK | u4:OK, u8:OK, u12:OK |
| NFR2.12 | OK | u4:OK, u8:OK, u12:OK |
| NFR2.13 | OK | u8:OK, u12:OK |
| NFR2.14 | OK | u12:OK |
| NFR2.15 | OK | u12:OK |
| NFR2.16 | OK | u12:OK |
| NFR2.17 | OK | u13:OK |
| NFR2.18 | OK | u13:OK |
| NFR2.19 | OK | u13:OK |
| NFR2.20 | OK | u13:OK |
| NFR2.21 | OK | u13:OK |
| NFR2.22 | OK | u13:OK |
| NFR2.23 | OK | u14:OK |
| NFR2.24 | OK | u14:OK |
| NFR2.25 | OK | u14:OK |
| NFR2.26 | OK | u14:OK |
| NFR2.27 | OK | u14:OK |
| NFR3.1 | Deferred: u5 (política) | u5:Deferred, u6:OK, u7:OK, u9:OK, u14:OK |
| NFR3.2 | Deferred: u5 (política) | u5:Deferred, u9:OK, u14:OK |
| NFR3.3 | OK | u5:OK, u9:OK, u14:OK |
| NFR3.4 | OK | u14:OK |
| NFR3.5 | OK | u14:OK |
| NFR4.1 | Deferred: u11 | u1:OK, u2:OK, u3:OK, u4:OK, u6:OK, u11:Deferred |
| NFR4.2 | Deferred: u11 | u1:OK, u2:OK, u3:OK, u4:OK, u6:OK, u11:Deferred |
| NFR4.3 | Deferred: u11 | u1:OK, u2:OK, u3:OK, u4:OK, u6:OK, u11:Deferred |
| NFR4.4 | Deferred: u11 | u1:OK, u2:OK, u3:OK, u4:OK, u6:OK, u7:OK, u9:OK, u10:OK, u11:Deferred |
| NFR4.5 | OK | u2:OK, u4:OK, u6:OK, u7:OK, u8:OK, u9:OK, u10:OK, u12:OK |
| NFR4.6 | OK | u2:OK, u4:OK, u6:OK, u7:OK, u8:OK, u9:OK, u10:OK, u12:OK |
| NFR4.7 | Deferred: u2 (aparelho) | u2:Deferred, u4:OK, u7:OK, u8:OK, u9:OK, u10:OK, u12:OK |
| NFR4.8 | OK | u4:N/A, u7:OK, u8:OK, u9:OK, u10:OK, u12:OK |
| NFR4.9 | OK | u4:N/A, u9:OK, u12:OK |
| NFR4.10 | OK | u12:OK |
| NFR4.11 | OK | u12:OK |
| NFR4.12 | OK | u13:OK |
| NFR4.13 | OK | u13:OK |
| NFR4.14 | OK | u13:OK |
| NFR4.15 | OK | u13:OK |
| NFR4.16 | OK | u14:OK |
| NFR5.4 | OK | u7:OK, u8:OK |
| NFR5.5 | OK | u7:OK, u8:OK |
| NFR5.8 | OK | u13:OK |
| NFR5.9 | OK | u13:OK |
| NFR5.10 | OK | u14:OK |
| NFR6.2 | OK | u7:OK, u8:OK |
| NFR6.4 | OK | u13:OK |
| NFR6.5 | OK | u14:OK |
| NFR7.1 | OK | u2:OK, u4:N/A, u6:OK, u14:OK |
| NFR7.2 | OK | u4:OK, u14:OK |
| NFR7.3 | OK | u4:OK, u14:OK |
| NFR7.4 | OK | u4:N/A, u14:OK |
| NFR8.1 | OK | u1:OK, u2:OK, u3:OK, u4:OK, u6:OK, u7:OK, u9:OK, u10:OK, u12:OK |
| NFR8.2 | Deferred: u11 | u7:OK, u8:OK, u9:OK, u10:OK, u11:Deferred |
| NFR8.3 | OK | u4:N/A, u12:OK |
| NFR8.4 | OK | u3:OK, u13:OK |
| NFR8.5 | OK | u14:OK |
| NFR8.6 | OK | u14:OK |
| NFR9.1 | Deferred: u7 (aparelho), u11 | u1:OK, u2:OK, u3:OK, u4:OK, u6:OK, u7:Deferred, u9:N/A, u10:OK, u11:Deferred |
| NFR9.2 | Deferred: u8 (aparelho), u11 | u2:OK, u3:OK, u4:OK, u6:OK, u7:OK, u8:Deferred, u9:OK, u10:OK, u11:Deferred |
| NFR9.3 | Deferred: u2 (aparelho), u11 | u2:Deferred, u3:OK, u4:OK, u6:OK, u7:OK, u8:OK, u11:Deferred |
| NFR9.4 | Deferred: u11 | u3:OK, u4:OK, u8:OK, u11:Deferred |
| NFR9.5 | Deferred: u11 | u3:OK, u4:OK, u8:OK, u11:Deferred |
| NFR9.6 | OK | u3:OK (carga G9: p95 5,56 ms), u4:OK, u8:OK, u12:OK |
| NFR9.7 | OK | u3:OK, u4:OK, u8:OK, u12:OK |
| NFR9.8 | OK | u3:OK, u4:OK, u13:OK |
| NFR9.9 | Deferred: u4 (carga) | u3:OK, u4:Deferred, u14:OK |
| NFR9.10 | Deferred: u4 (carga) | u4:Deferred |
| NFR9.11 | N/A | u4:N/A |
| NFR9.12 | OK | u4:OK |
| NFR9.13 | OK | u4:OK |
| NFR9.14 | N/A | u4:N/A |
| NFR9.15 | OK | u4:OK |
| NFR9.16 | N/A | u4:N/A |
| NFR10.2 | OK | u7:OK, u8:OK |
| NFR10.6 | OK | u13:OK |
| NFR10.7 | OK | u13:OK |
| NFR10.8 | OK | u14:OK |
