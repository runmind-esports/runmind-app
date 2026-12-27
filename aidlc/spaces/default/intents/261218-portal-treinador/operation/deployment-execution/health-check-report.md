# Health Check Report — Portal do Treinador (RunMind)

| Serviço | URL | Endpoint | Status | Latência |
|---|---|---|---|---|
| `runmid-api` | `https://runmid-api-uzaoi7uxnq-uc.a.run.app` | `/health` | ✅ 200 `{"status":"ok"}` | ~0.8s (cold start aceitável, instância única sem min-instances configurado) |
| `runmind-app` | `https://runmind-app-uzaoi7uxnq-uc.a.run.app` | `/` | ✅ 200 | ~1.0s |

## Avaliação qualitativa (NFR2 — Disponibilidade, sem meta numérica definida)

Conforme `requirements.md` NFR2, nenhuma meta numérica de disponibilidade foi definida nesta
intenção — o próprio requisito delega essa avaliação a esta etapa. Ambos os serviços
respondem com sucesso imediatamente após o deploy, sem downtime observado (Cloud Run faz
rolling update por padrão — a revisão antiga continua servindo tráfego até a nova passar no
healthcheck do próprio Cloud Run). Infraestrutura inalterada por esta feature: mesma instância
única de cada serviço, sem ambiente de staging, sem procedimento de rollback automatizado —
riscos já sinalizados em `team.md` (Deployment) e não introduzidos por este trabalho.

## Rollback (se necessário)

Nenhum script de rollback automatizado existe neste projeto (confirmado em team.md). Caminho
manual, caso necessário:

```bash
# runmid-api
gcloud run services update-traffic runmid-api --region us-central1 --project runmind-483617 \
  --to-revisions <revisão-anterior>=100

# runmind-app
gcloud run services update-traffic runmind-app --region us-central1 --project runmind-483617 \
  --to-revisions <revisão-anterior>=100
```

Cloud Run mantém a revisão anterior disponível (não some ao fazer deploy de uma nova), então
redirecionar 100% do tráfego de volta é suficiente — não há mudança de schema destrutiva
(`InitSchema` só cria, nunca remove/altera tabela existente), então um rollback de tráfego não
deixa o banco inconsistente com a revisão anterior.
