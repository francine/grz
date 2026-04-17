# PRP-05 — Maquina de Estado de Dados (Live/Cache/Saved/Demo) + SSE

## Objetivo

Implementar a abstracao transversal de resolucao de origem de dados que todos os modulos de plataforma consumirao. Entrega: resolver `getMetric(user, platform, kind)`, cache in-memory TTL por plataforma, leitura/escrita de `metric_snapshots`, dataset de demonstracao por modulo, badge no frontend (ja criado em PRP-04) e canal SSE de atualizacoes.

Referencias: `grz-data-freshness.md` completo; `grz-requirements.md` OSD020-OSD032, RNF020-RNF025.

## Execution Mode

`implementar`

## Escopo

### Backend (`apps/server`)

- Modulo `src/data/source-resolver.ts` com funcao `resolveSource({ userId, platform, kind, fetchLive })`:
  - Se ha conexao ativa com token valido → chama `fetchLive()`; se responder → grava snapshot + retorna `{ source: "live", data, capturedAt }`
  - Se falha ou sem conexao → tenta `metric_snapshots` recente (< X dias) → `{ source: "saved", data, capturedAt }`
  - Se nao ha snapshot → carrega fixture do modulo → `{ source: "demo", data, capturedAt: null }`
- `TTLMap<K, V>` in-memory com TTL configuravel por (platform, kind). Hit → retorna `{ source: "cache", ... }` internamente (transparente para frontend, badge mantida do estado subjacente que gerou o cache)
- TTL default por plataforma (conforme `grz-data-freshness.md`): Google Business 5min, Instagram 10min, YouTube 15min, Ads 10min, Places 1h, WhatsApp 2min
- Fixtures em `packages/shared/src/demo-fixtures/<platform>/<kind>.ts` — payloads deterministicos que alimentam os 14 modulos
- `GET /api/v1/metrics/:platform/:kind` — endpoint que o frontend consome, retorna `{ source, data, capturedAt }`
- `GET /api/v1/events` — canal SSE por sessao; broadcast de `metric.updated` quando snapshot e atualizado com diff em relacao ao anterior

### Frontend (`apps/web`)

- Hook `useMetric(platform, kind)` wrap de TanStack Query + SSE para invalidar cache
- Hook `useSSE()` com `EventSource` e reconexao automatica (keepalive 30s)
- Integracao do `DataSourceBadge` em todos os componentes de card de metrica (providers dos modulos vao consumir)

### Invariantes

- Proibido polling (CLAUDE.md) — atualizacoes via SSE
- Fixture nunca vaza para frontend sem `source: "demo"` no envelope
- `fetchLive` deve ter timeout maximo 10s; em timeout, considera falha e cai para `saved`
- `metric_snapshots` guarda apenas dados tipo metricas (jsonb), nunca tokens

## Features Atomicas

| ID | Feature |
|----|---------|
| F-DF-01 | `TTLMap` + testes de expiracao |
| F-DF-02 | `source-resolver` com pipeline live→cache→saved→demo |
| F-DF-03 | Endpoint `GET /metrics/:platform/:kind` + contrato de envelope |
| F-DF-04 | Canal SSE `/events` + evento `metric.updated` |
| F-DF-05 | Hook `useMetric` + `useSSE` no frontend |
| F-DF-06 | Fixtures de demonstracao para 6 plataformas (payload minimo) |

## Limites

- NAO implementar os fetches reais das APIs externas (ficam nos PRPs de cada modulo)
- NAO implementar retry exponencial aqui — so timeout e fallback
- NAO persistir historico de snapshots alem do mais recente por (user, platform, kind) nesta wave
- NAO implementar WebSocket (proibido pela norma)

## Dependencias

PRP-01, PRP-02, PRP-04

## Criterios de Aceite

- [ ] `GET /metrics/instagram/followers` sem conexao retorna `{ source: "demo", data: {...} }`
- [ ] Com conexao ativa e `fetchLive` mockado que responde, retorna `source: "live"` e grava snapshot
- [ ] Segunda chamada dentro do TTL nao reinvoca `fetchLive` (verificavel via mock counter)
- [ ] Com `fetchLive` que lanca erro, cai para `saved` se existe snapshot, senao `demo`
- [ ] `/events` mantem conexao aberta, envia keepalive a cada 30s, reconecta apos desconexao
- [ ] Frontend atualiza card quando recebe `metric.updated` sem refetch HTTP
- [ ] Nenhum codigo em `apps/web` faz `setInterval`/`setTimeout` para polling de `/api/v1/metrics`

## Rastreabilidade

Atende: D-004, D-005 (infra), D-020 (SSE), DF-01 a DF-06 de `grz-data-freshness.md`.
