# Design System Mapping — Portal do Treinador (RunMind)

Design system existente: Radix UI + Tailwind CSS + CVA (já em uso no portal).

| Elemento da UI | Componente/token existente | Novo? |
|---|---|---|
| Navegação lateral (4 itens) | Padrão de side nav a criar seguindo o espaçamento/tipografia do `PortalSidebar` existente | Novo (estrutura), reaproveita tokens |
| GroupCard | `Card` (`components/ui/`) + CVA variant `status` (aprovado/pendente) | Novo variant |
| ExceptionsCounter | Badge/contador — estender `components/ui/` com variant de urgência (alta/média/baixa) | Novo |
| PlanEditModal, TriageCaseModal | Radix `Dialog` (já usado em `RuleModal`/`ProfileFormModal`) | Reaproveita padrão |
| AthleteRow badge | `components/ui/` badge, variant automático/manual | Novo |
| Skeleton (loading) | `Shimmer` (`components/ui/Shimmer`) já existe no design system | Reaproveita |
| Banner de erro + retry | Novo componente `ErrorBanner` (com botão "Tentar novamente", usando `Button` existente), seguindo o padrão de cor/ícone de erro já usado em formulários do portal | Novo |
| Botões primário/secundário | `Button` (`components/ui/`) existente | Reaproveita |

## Tokens

Sem novos tokens de cor/espaçamento necessários — a paleta e escala de espaçamento existentes
(Tailwind config do projeto) cobrem os novos componentes. Apenas 2 variants novos de CVA
(status do grupo, urgência da fila) a adicionar aos componentes `Card`/badge existentes.

## Assumptions & Open Questions

None.
