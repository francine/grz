# PRP-07 — Dashboard Geral

## Objetivo

Implementar a tela inicial pos-login que consolida os principais indicadores de todas as plataformas conectadas, usando o resolver de dados (PRP-05) e a shell (PRP-04). Em modo demonstracao exibe dados ficticios com banner. Atualiza em tempo real via SSE.

Referencias: `grz-ui-guide.md` secao Dashboard; `grz-user-stories.md` US014-US016; `grz-requirements.md` OSD060-OSD068.

## Execution Mode

`implementar`

## Escopo

### Layout (`/` rota root autenticada)

Grid responsivo com 4 secoes empilhaveis (conforme `grz-ui-guide.md`):
1. **Header de boas-vindas** — nome do usuario + status agregado das conexoes (ex: "4 de 6 plataformas conectadas")
2. **Cards de indicadores por plataforma conectada** — um card por plataforma com 2-3 numeros principais e mini sparkline de 7 dias
3. **Grafico de evolucao agregada** — linha com alcance/engajamento somado das ultimas 4 semanas (Recharts)
4. **Sugestoes de conteudo** — top 3 ideias priorizadas (consumidas de fixture agora, do Gerador de Ideias em wave futura)

### Fontes de dados

| Secao | Endpoint consumido |
|-------|-------------------|
| Status das conexoes | `GET /api/v1/connections` (PRP-06) |
| Cards por plataforma | `GET /api/v1/metrics/:platform/summary` (novo) |
| Grafico agregado | `GET /api/v1/dashboard/aggregate` (novo) |
| Sugestoes | `GET /api/v1/ideas/top` (fixture por ora) |

Todos os endpoints retornam envelope `{ source, data, capturedAt }` via resolver.

### Metricas por plataforma na secao Summary

| Plataforma | Metricas resumo |
|------------|-----------------|
| google_business | nota media, reviews totais, visualizacoes 30d |
| instagram | seguidores, engajamento medio 30d, alcance 30d |
| youtube | inscritos, visualizacoes 30d, watch time 30d |
| google_ads | investimento 30d, ROAS 30d, conversoes 30d |
| meta_ads | investimento 30d, ROAS 30d, conversoes 30d |
| whatsapp | conversas 30d, leads 30d, taxa conversao |

### Comportamentos

- Cada card exibe `DataSourceBadge` conforme envelope
- Em plataforma desconectada: card em estado "Empty" com CTA "Conectar" apontando para `/conexoes`
- Modo demonstracao global: banner no topo "Voce esta em modo demonstracao. Os dados abaixo sao ficticios." se todas as 6 estao em `demo`
- SSE: quando recebe `metric.updated` para qualquer plataforma, atualiza apenas o card afetado sem re-render geral
- Skeletons enquanto TanStack Query carrega; timeout > 10s exibe erro com botao "Tentar novamente"

## Features Atomicas

| ID | Feature |
|----|---------|
| F-DG-01 | Endpoint `/metrics/:platform/summary` com aggregacao de snapshots |
| F-DG-02 | Endpoint `/dashboard/aggregate` (linha agregada) |
| F-DG-03 | Rota `/` com header + grid de cards |
| F-DG-04 | Grafico de evolucao (Recharts) |
| F-DG-05 | Secao de sugestoes de conteudo (fixture) |
| F-DG-06 | SSE — atualizacao granular de cards sem reload |

## Limites

- NAO implementar logica do Gerador de Ideias (consumir fixture)
- NAO chamar APIs externas diretamente aqui — via resolver PRP-05
- NAO adicionar filtros de periodo (so 30d fixo nesta wave)
- NAO adicionar drag-and-drop de cards
- NAO personalizar layout por usuario

## Dependencias

PRP-01, PRP-02, PRP-03, PRP-04, PRP-05, PRP-06

## Criterios de Aceite

- [ ] Apos login, `/` carrega e mostra 6 cards (um por plataforma)
- [ ] Usuario sem conexoes ve banner de demonstracao + badges "Demo" em todos os cards
- [ ] Desconectar uma plataforma reflete card em estado "Conectar"
- [ ] Grafico agregado renderiza com >= 4 pontos em modo demo
- [ ] `metric.updated` via SSE atualiza o numero do card afetado sem refetch http
- [ ] Timeout de API exibe mensagem de erro com retry
- [ ] Responsivo: cards viram coluna unica abaixo de 768px

## Rastreabilidade

Atende: D-009, US014-US016, OSD060-OSD068.
