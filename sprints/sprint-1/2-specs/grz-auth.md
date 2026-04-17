# GRZ - Feature Spec: Autenticacao e LGPD

Fluxo completo de login com Google OAuth 2.0, consentimento LGPD, exportacao e exclusao de dados.

---

## 1. Escopo

IDs proprios com prefixo `AU`.

Inclui:
- AU-01 Login com Google
- AU-02 Criacao automatica de perfil
- AU-03 Modal de consentimento LGPD no primeiro acesso
- AU-04 Sessao via cookie HTTP-only (Lucia)
- AU-05 Logout
- AU-06 Exportacao de dados pessoais
- AU-07 Exclusao de conta com auditoria

---

## 2. Componentes UI

### 2.1 `<LoginPage>`
**Localizacao**: `apps/web/src/routes/login.tsx`

```ts
interface LoginPageProps {}
```

Comportamentos:
- Renderiza botao "Entrar com Google" chamando `POST /api/v1/auth/google/start`
- Rodape com links para `/legal/termos` e `/legal/privacidade`
- Se sessao existe, redireciona para `/`

### 2.2 `<ConsentModal>`
**Localizacao**: `apps/web/src/components/consent-modal.tsx`

```ts
interface ConsentModalProps {
  tosVersion: string;
  privacyVersion: string;
  onAccept: () => Promise<void>;
  onDecline: () => void;
}
```

Comportamentos:
- Dialog bloqueante (Radix Dialog, nao fecha com Esc)
- Render markdown do ToS e Privacidade em abas
- Checkbox "Li e aceito" habilita botao "Continuar"
- "Recusar" → chama logout

### 2.3 `<AccountSettingsPage>`
**Localizacao**: `apps/web/src/routes/_app/settings.tsx`

Abas: Perfil, Privacidade, Conexoes.

Aba Privacidade tem:
- Botao "Exportar meus dados" → baixa JSON
- Botao "Excluir minha conta" → abre `<DeleteAccountDialog>`

### 2.4 `<DeleteAccountDialog>`
**Localizacao**: `apps/web/src/components/delete-account-dialog.tsx`

```ts
interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}
```

Comportamentos:
- Input "digite EXCLUIR para confirmar"
- Submit chama `POST /api/v1/me/delete`
- Em sucesso, desloga e redireciona para `/login?deleted=1`

---

## 3. Schema SQL

Tabelas ja definidas em `grz-er.md`:
- `users` (google_sub UNIQUE)
- `consent_records` (user_id FK, tos_version, privacy_version, accepted_at, ip_address, user_agent)
- `audit_logs` (action `account.delete.request`, `account.export`)

Migracao especifica desta feature:

```sql
CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions (user_id);
```

---

## 4. Server Actions (assinaturas)

```ts
// apps/server/src/routes/auth.ts
POST /api/v1/auth/google/start
  → 302 Location: https://accounts.google.com/o/oauth2/v2/auth?...&state=<csrf>

GET  /api/v1/auth/google/callback?code=...&state=...
  → set-cookie grz_session=...; 302 / ou /consent

POST /api/v1/auth/logout
  → 204

// apps/server/src/routes/me.ts
GET  /api/v1/me
  → 200 { id, email, name, avatar_url, consent_accepted: boolean }

POST /api/v1/me/consent
  body: { tos_version, privacy_version }
  → 204

GET  /api/v1/me/export
  → 200 application/json (dump completo)

POST /api/v1/me/delete
  body: { confirmation: "EXCLUIR" }
  → 202 { scheduled_for: ISO }
```

Handlers usam Lucia para validar sessao. `GET /me/export` retorna:

```ts
interface UserExport {
  profile: { id, email, name, created_at };
  consents: ConsentRecord[];
  connections: Array<Omit<PlatformConnection, "access_token_ciphertext" | "refresh_token_ciphertext" | "token_iv">>;
  snapshots: MetricSnapshot[];
  calendar_items: ContentCalendarItem[];
  ideas: ContentIdea[];
}
```

---

## 5. Hook Frontend

```ts
// apps/web/src/hooks/use-session.ts
interface UseSessionResult {
  user: Me | null;
  isLoading: boolean;
  needsConsent: boolean;
  logout: () => Promise<void>;
  acceptConsent: () => Promise<void>;
}

function useSession(): UseSessionResult;
```

Implementado via TanStack Query + `/api/v1/me`.

---

## 6. Integracao no App

`apps/web/src/router/index.tsx` — guard na route tree:

```tsx
const protectedRoute = createRoute({
  beforeLoad: async ({ context }) => {
    const me = await context.queryClient.ensureQueryData(meQuery);
    if (!me) throw redirect({ to: "/login" });
    if (!me.consent_accepted) throw redirect({ to: "/consent" });
  },
});
```

Root layout renderiza `<ConsentModal>` se `needsConsent` for `true` e rota atual nao e `/login`.

---

## 7. Criptografia de Tokens

```ts
// apps/server/src/lib/crypto.ts
function encryptToken(plain: string): { ciphertext: Buffer; iv: Buffer; keyVersion: number };
function decryptToken(ciphertext: Buffer, iv: Buffer, keyVersion: number): string;
```

- Algoritmo: AES-256-GCM
- Chave atual: `TOKEN_ENCRYPTION_KEY` (32 bytes base64)
- Chave anterior: `TOKEN_ENCRYPTION_KEY_PREV` (rotacao)
- `keyVersion` persistido na mesma linha de `platform_connections`

---

## 8. Processo de Exclusao

1. `POST /me/delete` marca `users.deletion_requested_at = now()`
2. Cria `audit_logs.action = 'account.delete.request'` com metadata
3. Invalida sessao
4. Job diario (cron simples via `setInterval` na wave 1) apaga fisicamente registros com `deletion_requested_at < now() - 30d`
5. Delete em cascade via FK `ON DELETE CASCADE` cobre: sessoes, consent_records, connections, snapshots, calendar, ideas
6. `audit_logs` do usuario mantem `user_id` como `NULL` apos exclusao (trigger)

---

## 9. Metricas

| Metrica | Alvo |
|---------|------|
| Latencia login Google (end-to-end) | p95 < 3s |
| Falha de refresh de sessao | < 0.1% |
| Tempo ate exclusao efetivada | <= 30 dias |

---

## 10. Rastreabilidade

| Componente / Acao | Requisitos |
|-------------------|-----------|
| LoginPage | OSD001, OSD006 |
| ConsentModal | OSD007, OSD010, OSD013 |
| AccountSettingsPage / export | OSD011 |
| DeleteAccountDialog | OSD012, RNF012 |
| Cookie HTTP-only | RNF001, RNF002 |
| State CSRF | RNF003 |
| Cripto AES-GCM | RNF010, RNF011 |
