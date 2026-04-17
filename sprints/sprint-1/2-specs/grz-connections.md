# GRZ - Feature Spec: Conexoes Externas

Central de integracao OAuth das plataformas suportadas com refresh automatico e revogacao.

---

## 1. Escopo

IDs com prefixo `CX`.

- CX-01 Listagem de plataformas com status
- CX-02 Inicio do fluxo OAuth por plataforma
- CX-03 Callback de OAuth e persistencia cifrada
- CX-04 Refresh automatico com backoff
- CX-05 Revogacao e desconexao
- CX-06 Badge de data do ultimo sync

Plataformas na wave 1: Google Business Profile, YouTube, Google Ads, Instagram (Meta), Meta Ads, WhatsApp (Evolution).

---

## 2. Componentes UI

### 2.1 `<ConnectionsPage>`
**Localizacao**: `apps/web/src/routes/_app/conexoes.tsx`

Comportamentos:
- Busca `GET /api/v1/connections` via TanStack Query
- Renderiza grid responsivo de `<ConnectionCard>`
- Query param `?ok=1` exibe toast "Plataforma conectada"
- Query param `?error=<msg>` exibe toast erro

### 2.2 `<ConnectionCard>`

```ts
interface ConnectionCardProps {
  platform: Platform;                // enum
  status: ConnectionStatus;          // 'desconectado' | 'conectado' | 'expirado' | 'erro'
  label?: string;
  lastSyncAt?: string;
  onConnect: () => void;
  onDisconnect: () => void;
  onReauth: () => void;
}
```

Comportamentos:
- Logo da plataforma + nome
- Status com chip colorido (verde/conectado, amarelo/expirado, cinza/desconectado, vermelho/erro)
- `lastSyncAt` formatado relativo (ex: "ha 2h")
- CTA `Conectar` / `Reconectar` / `Desconectar` conforme status
- Desconectar abre `<ConfirmDialog>` proprio

### 2.3 `<PlatformConnectCallback>`

Pagina de transicao durante o callback, exibe spinner. Rota: `/conexoes/callback/:platform`.

---

## 3. Schema SQL

Ja definido em `grz-er.md`:
- `platform_connections` (UNIQUE por `(user_id, platform)`)
- `oauth_token_versions`
- `audit_logs`

---

## 4. Server Actions (assinaturas)

```ts
// apps/server/src/routes/connections.ts
GET    /api/v1/connections
  → 200 Connection[]
  type Connection = {
    platform: Platform;
    status: ConnectionStatus;
    external_account_label: string | null;
    last_sync_at: string | null;
    last_error: string | null;
    scopes: string[];
  };

POST   /api/v1/connections/:platform/start
  body: { redirect_after?: string }
  → 200 { authorize_url: string, state: string }

GET    /api/v1/connections/:platform/callback?code=...&state=...
  → 302 /conexoes?ok=1    (ou ?error=<msg>)

POST   /api/v1/connections/:platform/disconnect
  → 204

POST   /api/v1/connections/:platform/refresh
  → 200 { status: ConnectionStatus, expires_at: string | null }
```

---

## 5. Provider Registry

```ts
// apps/server/src/providers/index.ts
interface OAuthProvider {
  platform: Platform;
  authorizeUrl(params: { state: string; redirectUri: string }): string;
  exchangeCode(params: { code: string; redirectUri: string }): Promise<TokenSet>;
  refresh(tokens: TokenSet): Promise<TokenSet>;
  revoke(tokens: TokenSet): Promise<void>;
  scopes: string[];
}

const providers: Record<Platform, OAuthProvider>;
```

Providers implementados:
- `google-business` — escopo `https://www.googleapis.com/auth/business.manage`
- `youtube` — `youtube.readonly` + `yt-analytics.readonly`
- `google-ads` — `https://www.googleapis.com/auth/adwords`
- `instagram-meta` — `instagram_basic,instagram_manage_insights,pages_read_engagement`
- `meta-ads` — `ads_read`
- `whatsapp` — usa token de instancia manual (sem OAuth; form proprio)

WhatsApp usa um drawer especial `<WhatsAppConnectDrawer>` com input de endpoint e apiKey (cifrado igual token).

---

## 6. Refresh Automatico

### Estrategia

- Middleware `ensureFreshToken(connectionId)` chamado antes de cada fetch de metrica
- Se `token_expires_at` < `now + 60s`:
  - tenta `provider.refresh`
  - 3 tentativas com backoff 1s, 4s, 10s
  - em caso de sucesso grava nova versao em `oauth_token_versions` + atualiza `platform_connections`
  - em caso de falha marca `status = 'expirado'` e registra `last_error`
- Ao marcar como `expirado`, emite evento SSE `connection.expired` para o frontend

---

## 7. Hook Frontend

```ts
interface UseConnectionsResult {
  connections: Connection[];
  isLoading: boolean;
  connect: (platform: Platform) => void;    // redireciona para authorize_url
  disconnect: (platform: Platform) => Promise<void>;
  reauth: (platform: Platform) => void;
}

function useConnections(): UseConnectionsResult;
```

Invalidacao:
- Evento SSE `connection.updated` invalida `["connections"]`
- Evento SSE `connection.expired` idem + toast

---

## 8. Integracao no App

Sidebar fixa inclui item "Conexoes" em `/conexoes`. O Dashboard Geral usa `useConnections()` para decidir se um card de plataforma mostra CTA de conectar ou dados.

```tsx
const { connections } = useConnections();
const igConnected = connections.find(c => c.platform === "instagram")?.status === "conectado";
```

---

## 9. Seguranca

- `state` gerado por HMAC-SHA256 de `user_id + nonce + platform`, validado no callback
- Redirect URIs registrados estritamente na console de cada plataforma
- Tokens cifrados AES-256-GCM antes de gravar
- Revogacao explicita chama endpoint da plataforma (quando disponivel) alem de apagar linha
- Logs nunca incluem valores de token

---

## 10. Metricas

| Metrica | Alvo |
|---------|------|
| Taxa de sucesso de `start → callback` | >= 95% |
| Taxa de sucesso de refresh automatico | >= 98% |
| Tempo p95 de callback end-to-end | < 4s |

---

## 11. Rastreabilidade

| Componente / Acao | Requisitos |
|-------------------|-----------|
| ConnectionsPage | OSD066, OSD031, OSD032 |
| start/callback | OSD030, RNF003, RNF010 |
| disconnect | OSD035 |
| refresh middleware | OSD033, OSD034, RNF030, RNF031 |
| provider registry | Matriz de escopos em grz-requirements.md |
| SSE connection.* | RNF060 |
