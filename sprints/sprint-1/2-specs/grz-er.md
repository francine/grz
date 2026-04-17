# GRZ - Modelo de Dados

Modelo relacional do GRZ em PostgreSQL, com isolamento multi-tenant via `user_id`.

---

## Diagrama Macro

```mermaid
erDiagram
  users ||--o{ consent_records : "registra"
  users ||--o{ platform_connections : "possui"
  users ||--o{ metric_snapshots : "possui"
  users ||--o{ content_calendar_items : "possui"
  users ||--o{ content_ideas : "possui"
  users ||--o{ audit_logs : "gera"
  platform_connections ||--o{ metric_snapshots : "alimenta"
  platform_connections ||--o{ oauth_token_versions : "historico"
```

---

## users

Perfil do usuario autenticado via Google.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | Identificador primario |
| google_sub | text UNIQUE | nao | `sub` do ID token do Google |
| email | text | nao | Email do Google |
| name | text | sim | Nome do perfil |
| avatar_url | text | sim | URL da foto |
| created_at | timestamptz | nao | Data de criacao |
| last_login_at | timestamptz | sim | Ultimo login |
| deletion_requested_at | timestamptz | sim | Marca pedido de exclusao LGPD |

```sql
CREATE UNIQUE INDEX users_google_sub_idx ON users (google_sub);
CREATE INDEX users_email_idx ON users (email);
```

---

## consent_records

Trilha de consentimentos LGPD aceitos pelo usuario.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| user_id | uuid FK users.id | nao | |
| tos_version | text | nao | Versao do ToS aceita |
| privacy_version | text | nao | Versao da Politica aceita |
| accepted_at | timestamptz | nao | |
| ip_address | inet | sim | |
| user_agent | text | sim | |

---

## platform_connections

Conexoes OAuth ativas ou inativas por plataforma.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| user_id | uuid FK users.id | nao | |
| platform | platform_enum | nao | Plataforma |
| status | connection_status_enum | nao | Estado atual |
| external_account_id | text | sim | Ex: Instagram Business ID |
| external_account_label | text | sim | Nome exibivel |
| access_token_ciphertext | bytea | sim | Token cifrado (AES-256-GCM) |
| refresh_token_ciphertext | bytea | sim | Refresh cifrado |
| token_iv | bytea | sim | IV usado na cifra |
| token_expires_at | timestamptz | sim | |
| scopes | text[] | sim | |
| last_sync_at | timestamptz | sim | |
| last_error | text | sim | |
| created_at | timestamptz | nao | |
| updated_at | timestamptz | nao | |

```sql
CREATE TYPE platform_enum AS ENUM (
  'google_business',
  'google_places',
  'instagram',
  'youtube',
  'google_ads',
  'meta_ads',
  'whatsapp'
);

CREATE TYPE connection_status_enum AS ENUM (
  'desconectado',
  'conectado',
  'expirado',
  'erro'
);

CREATE UNIQUE INDEX platform_connections_unique
  ON platform_connections (user_id, platform);

CREATE INDEX platform_connections_status_idx
  ON platform_connections (user_id, status);
```

---

## oauth_token_versions

Historico de versoes de token por conexao (para auditoria e rollback).

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| connection_id | uuid FK platform_connections.id | nao | |
| issued_at | timestamptz | nao | |
| revoked_at | timestamptz | sim | |
| reason | text | sim | Motivo da revogacao |

---

## metric_snapshots

Snapshot JSON versionado das metricas por plataforma.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| user_id | uuid FK users.id | nao | |
| connection_id | uuid FK platform_connections.id | sim | |
| platform | platform_enum | nao | |
| snapshot_kind | snapshot_kind_enum | nao | Ex: `overview`, `instagram_insights` |
| payload | jsonb | nao | Dados crus mapeados |
| schema_version | int | nao | Versao do payload |
| captured_at | timestamptz | nao | Quando o dado foi buscado |
| created_at | timestamptz | nao | |

```sql
CREATE TYPE snapshot_kind_enum AS ENUM (
  'dashboard_overview',
  'gbp_profile',
  'instagram_insights',
  'youtube_analytics',
  'google_ads_campaigns',
  'meta_ads_campaigns',
  'whatsapp_stats'
);

CREATE INDEX metric_snapshots_user_platform_kind_idx
  ON metric_snapshots (user_id, platform, snapshot_kind, captured_at DESC);
```

---

## content_calendar_items

Agenda de conteudo do usuario.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| user_id | uuid FK users.id | nao | |
| platform | platform_enum | nao | |
| scheduled_for | date | nao | |
| time_of_day | time | sim | |
| title | text | nao | |
| body | text | sim | |
| format | calendar_format_enum | sim | |
| source_idea_id | uuid FK content_ideas.id | sim | |
| status | calendar_status_enum | nao | |
| created_at | timestamptz | nao | |
| updated_at | timestamptz | nao | |

```sql
CREATE TYPE calendar_format_enum AS ENUM (
  'reel', 'short', 'carrossel', 'imagem', 'video_longo', 'post', 'story'
);

CREATE TYPE calendar_status_enum AS ENUM (
  'rascunho', 'agendado', 'publicado', 'cancelado'
);

CREATE INDEX calendar_user_week_idx
  ON content_calendar_items (user_id, scheduled_for);
```

---

## content_ideas

Ideias geradas por IA ou criadas manualmente.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| user_id | uuid FK users.id | nao | |
| title | text | nao | |
| hook | text | sim | |
| format | calendar_format_enum | sim | |
| theme | text | sim | |
| viral_score | int | sim | 0-100 |
| urgency | urgency_enum | sim | |
| origin | idea_origin_enum | nao | |
| created_at | timestamptz | nao | |

```sql
CREATE TYPE urgency_enum AS ENUM ('baixa', 'media', 'alta', 'urgente');
CREATE TYPE idea_origin_enum AS ENUM ('ia', 'manual', 'pesquisa_viral');
CREATE INDEX content_ideas_user_score_idx
  ON content_ideas (user_id, viral_score DESC);
```

---

## audit_logs

Eventos sensiveis: consentimento, export, delete, revogacao de token.

| Campo | Tipo | Nulavel | Descricao |
|-------|------|---------|-----------|
| id | uuid PK | nao | |
| user_id | uuid FK users.id | sim | |
| action | text | nao | Ex: `account.delete.request`, `connection.revoke` |
| metadata | jsonb | sim | |
| created_at | timestamptz | nao | |

```sql
CREATE INDEX audit_logs_user_action_idx
  ON audit_logs (user_id, action, created_at DESC);
```

---

## Relacionamentos

1. `users (1)` - `consent_records (N)`
2. `users (1)` - `platform_connections (N)` com UNIQUE por `(user_id, platform)`
3. `platform_connections (1)` - `oauth_token_versions (N)`
4. `users (1)` - `metric_snapshots (N)` e `platform_connections (1)` - `metric_snapshots (N)`
5. `users (1)` - `content_calendar_items (N)`
6. `users (1)` - `content_ideas (N)` - `content_calendar_items (N)` via `source_idea_id`
7. `users (1)` - `audit_logs (N)`

---

## Rastreabilidade

| Entidade | Requisitos |
|----------|-----------|
| users | OSD002, OSD020 |
| consent_records | OSD007, OSD010 |
| platform_connections | OSD030-OSD035, RNF010, RNF020 |
| oauth_token_versions | RNF012 |
| metric_snapshots | OSD041, OSD042, RNF041 |
| content_calendar_items | OSD067 |
| content_ideas | OSD068 |
| audit_logs | OSD012, RNF012 |
