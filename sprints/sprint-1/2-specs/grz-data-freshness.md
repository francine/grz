# GRZ - Feature Spec: Maquina de Estado de Dados (Live/Cache/Saved/Demo)

Abstracao transversal que define como cada modulo consulta, serve e indica a origem dos dados.

---

## 1. Escopo

IDs com prefixo `DF`.

- DF-01 Resolver de fonte de dados por (user, platform, kind)
- DF-02 Cache in-memory com TTL por plataforma
- DF-03 Snapshot persistente em `metric_snapshots`
- DF-04 Dataset de demonstracao por modulo
- DF-05 Badge de origem no frontend
- DF-06 Eventos SSE de atualizacao

---

## 2. Estados e Prioridade

| Ordem | Estado | Origem | Badge |
|-------|--------|--------|-------|
| 1 | `live` | API real, token valido | Verde "Ao vivo" |
| 2 | `cache` | Mesmo dado anterior dentro do TTL | Nao exibido |
| 3 | `saved` | Snapshot no banco | Amarelo "Salvo ha <t>" |
| 4 | `demo` | Fixture por modulo | Azul "Demo" |

---

## 3. API Interna

```ts
// apps/server/src/lib/data-freshness.ts

type Source = "live" | "cache" | "saved" | "demo";

interface SourceMeta {
  source: Source;
  captured_at: string | null;   // ISO, null em demo
  platform: Platform;
  kind: SnapshotKind;
}

interface Envelope<T> {
  meta: SourceMeta;
  data: T;
}

interface Fetcher<T> {
  platform: Platform;
  kind: SnapshotKind;
  ttlSeconds: number;
  fetchLive(ctx: FetchContext): Promise<T>;   // chama API real
  demoData(): T;                              // fixture
  schemaVersion: number;
}

async function resolveMetric<T>(
  userId: string,
  fetcher: Fetcher<T>,
): Promise<Envelope<T>>;
```

### Algoritmo

```
1. connection = platform_connections WHERE user_id AND platform
2. SE connection.status != 'conectado':
     snap = ultimo metric_snapshot (user_id, platform, kind)
     SE snap: retornar { source: "saved", data: snap.payload, captured_at: snap.captured_at }
     SENAO: retornar { source: "demo", data: fetcher.demoData(), captured_at: null }
3. SE cache in-memory hit (chave = user_id:platform:kind):
     retornar { source: "cache", data, captured_at: entry.captured_at }
4. TENTAR fetcher.fetchLive:
     ok → salvar metric_snapshot, setar cache com TTL, retornar { source: "live", ... }
     falha →
       snap = ultimo metric_snapshot
       SE snap: retornar { source: "saved", ... }
       SENAO: retornar { source: "demo", ... }
```

---

## 4. Cache In-Memory

```ts
class TTLMap<K, V> {
  constructor(private defaultTtlMs: number);
  set(key: K, value: V, ttlMs?: number): void;
  get(key: K): { value: V; expiresAt: number } | undefined;
  delete(key: K): void;
}
```

- Instancia unica por processo do server
- Chave: `${user_id}:${platform}:${kind}`
- TTL por plataforma definido em `grz-design.md` secao Cache

---

## 5. Snapshot Persistente

```sql
INSERT INTO metric_snapshots
  (user_id, connection_id, platform, snapshot_kind, payload, schema_version, captured_at)
VALUES ($1, $2, $3, $4, $5, $6, now());
```

Query de leitura:

```sql
SELECT payload, captured_at
FROM metric_snapshots
WHERE user_id = $1 AND platform = $2 AND snapshot_kind = $3
ORDER BY captured_at DESC
LIMIT 1;
```

Retencao: manter apenas os 10 snapshots mais recentes por `(user_id, platform, kind)` — job de housekeeping diario.

---

## 6. Datasets de Demonstracao

Fixtures versionadas em `packages/shared/demo/<kind>.json`. Cada modulo provem sua fixture via `fetcher.demoData()`.

Regras:
- Valores plausiveis, nao zeros
- Datas relativas (calculadas em tempo de execucao) para parecer fresco
- Banner "Modo Demonstracao" sempre visivel quando algum `meta.source === "demo"` no payload consolidado do dashboard

---

## 7. Contrato HTTP

Toda rota de metrica retorna `Envelope<T>`:

```http
GET /api/v1/metrics/instagram/overview
200
Content-Type: application/json

{
  "meta": {
    "source": "live",
    "captured_at": "2026-04-17T12:34:56Z",
    "platform": "instagram",
    "kind": "instagram_insights"
  },
  "data": { ... }
}
```

---

## 8. Frontend

```ts
// apps/web/src/hooks/use-metric.ts
function useMetric<T>(key: string, url: string): {
  data: T | undefined;
  meta: SourceMeta | undefined;
  isLoading: boolean;
  refresh: () => void;
};
```

Componente `<DataSourceBadge source meta capturedAt>`:

```tsx
<MetricCard title="Seguidores" value={data?.followers}>
  <DataSourceBadge meta={meta} />
</MetricCard>
```

Invalidacao:
- Evento SSE `metric.updated` com `{ platform, kind }` invalida a query correspondente

---

## 9. Eventos SSE

```ts
type DataEvent =
  | { type: "metric.updated"; platform: Platform; kind: SnapshotKind; captured_at: string }
  | { type: "connection.expired"; platform: Platform }
  | { type: "connection.updated"; platform: Platform };
```

Emitidos pelo server atraves do canal `/api/v1/events` existente.

---

## 10. Metricas

| Metrica | Alvo |
|---------|------|
| p95 resolve com cache hit | < 20ms |
| p95 resolve com saved | < 200ms |
| p95 resolve com live | < 2s |
| Taxa de cache hit (apos warm-up) | >= 60% |

---

## 11. Rastreabilidade

| Componente / Acao | Requisitos |
|-------------------|-----------|
| resolveMetric | OSD041-OSD044 |
| TTLMap | RNF040 |
| metric_snapshots | OSD041, OSD042, RNF041 |
| Demo datasets | OSD043, RNF061 |
| DataSourceBadge | OSD040 |
| SSE metric.updated | RNF060 |
