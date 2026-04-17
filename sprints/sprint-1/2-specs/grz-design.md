# GRZ - Design e Arquitetura

Stack, topologia e decisoes tecnicas vinculantes para a implementacao do GRZ.

---

## Stack Tecnologico

| Camada | Tecnologia | Versao | Justificativa |
|--------|-----------|--------|---------------|
| Monorepo | npm workspaces | >= 10 | Alinhado ao padrao do harness agentic-workflow |
| Runtime | Node.js | >= 20 | Requerido por Hono e tsup ESM |
| Backend HTTP | Hono | ^4 | Leve, suporta SSE nativo, padrao do harness |
| Frontend | Vite + React | Vite ^5, React ^19 | SPA rapida, compativel com TanStack Router |
| Roteamento frontend | TanStack Router | ^1 | Type-safe, ja adotado em `apps/web` |
| Estado de servidor | TanStack Query | ^5 | Cache/invalidation + SSE-friendly |
| UI primitives | Radix UI + CVA + Tailwind | Radix ^1, Tailwind ^3 | Mesmo padrao de `packages/ui` |
| Banco | PostgreSQL | >= 15 | Gerenciado na nuvem (Neon/Supabase), suporta jsonb + RLS futura |
| ORM | Drizzle ORM | ^0.30 | Type-safe, leve, schema em TS |
| Migracoes | drizzle-kit | ^0.24 | Acompanha Drizzle |
| Autenticacao | Lucia + Google OAuth | Lucia ^3 | Sessao em cookie HTTP-only, simples |
| Cripto | node:crypto (AES-256-GCM) | built-in | Sem dependencias extras |
| Jobs (futuro) | BullMQ + Redis | ^5 | Previsto para Sistema de Habilidades (fora da wave 1) |
| Realtime | Hono SSE | - | Proibido polling por norma do projeto |
| PDF (futuro) | Puppeteer | - | Relatorios, fora da wave 1 |
| LLM | Anthropic SDK | ^0.30 | Gerador de Ideias com Claude |

---

## Topologia da Aplicacao

```
apps/
  server/          # Hono API + SSE + OAuth callbacks
  web/             # Vite SPA (React + TanStack Router + Query)
packages/
  db/              # Drizzle schema + migracoes + client
  ui/              # Componentes compartilhados (Radix + CVA + Tailwind)
  shared/          # Tipos, zod schemas compartilhados entre server e web
```

### Fluxo de Requisicao

1. Web carrega `index.html`, bundle React inicializa TanStack Router
2. Rota protegida verifica cookie `grz_session` via `GET /api/v1/me`
3. Se nao autenticado → redireciona para `/login`
4. Acao do usuario dispara `fetch` autenticado para `/api/v1/...`
5. Server valida sessao, filtra query por `user_id`, retorna JSON
6. Updates ao vivo chegam por `/api/v1/events` (SSE) e invalidam queries

### Fluxo OAuth de Plataforma

1. Web: `POST /api/v1/connections/:platform/start` retorna `authorize_url` com `state`
2. Browser segue `authorize_url`; usuario autoriza na plataforma
3. Plataforma redireciona para `GET /api/v1/connections/:platform/callback`
4. Server troca `code` por tokens, cifra com AES-256-GCM e grava
5. Redireciona para `/conexoes?ok=1`

### Fluxo Live/Cache/Saved/Demo

```
Rota frontend do modulo X solicita /api/v1/metrics/X
  ↓
Server: ha conexao conectada?
  ├─ nao → serve snapshot demo (kind='demo')   → 200 { source: "demo", data }
  └─ sim →
        cache in-memory hit?
          ├─ sim → 200 { source: "cache", data }
          └─ nao →
                fetch API real
                  ├─ ok → grava snapshot, cache, 200 { source: "live", data, captured_at }
                  └─ falha → ultimo snapshot do banco
                        ├─ existe → 200 { source: "saved", data, captured_at }
                        └─ nao → 200 { source: "demo", data }
```

---

## Ambientes

| Ambiente | URL Web | URL API | DB | Cookies |
|----------|---------|---------|-----|---------|
| dev | http://localhost:5173 | http://localhost:8787 | Postgres local (Docker) | SameSite=Lax, Secure=false |
| staging | https://stg.grz.app | https://api.stg.grz.app | Neon branch staging | SameSite=Lax, Secure=true |
| prod | https://grz.app | https://api.grz.app | Neon branch prod | SameSite=Lax, Secure=true |

Secrets sao gerenciados via dotenvx (skill `enc-encryption`).

---

## Seguranca

| Aspecto | Decisao |
|---------|---------|
| Sessao | Cookie `grz_session` HTTP-only, SameSite=Lax, Secure em prod, 30d |
| CSRF OAuth | Parametro `state` aleatorio de 32 bytes, assinado e validado |
| Criptografia de tokens | AES-256-GCM com chave em `TOKEN_ENCRYPTION_KEY` (32 bytes base64) |
| Rotacao de chave | `TOKEN_ENCRYPTION_KEY_PREV` suportada, cada token persistido com `key_version` |
| Rate limit | Middleware por `user_id` e por IP (100 req/min) |
| Headers | Helmet-like: HSTS, X-Content-Type-Options, X-Frame-Options, CSP restritiva |
| Logs | Nunca logar tokens nem Authorization headers |

---

## Estrategia de Cache e Rate Limiting

| Plataforma | TTL Cache In-Memory | TTL Snapshot no Banco | Observacao |
|------------|---------------------|----------------------|-----------|
| Google Business Profile | 10 min | 24h | API tem cota diaria |
| Google Places | 15 min | 7 dias | Dados publicos, low volatility |
| Instagram Graph | 5 min | 1h | Metricas mudam rapido |
| YouTube Analytics | 30 min | 24h | Quota diaria estrita |
| Google Ads | 15 min | 6h | Quota de report API |
| Meta Marketing | 15 min | 6h | Rate limit agressivo |
| WhatsApp (Evolution) | 1 min | 30 min | Instancia propria |

Cache in-memory por processo usando Map com expiracao; aceitavel no single-node da wave 1.

---

## Performance

| Metrica | Alvo | Ferramenta |
|---------|------|-----------|
| First Contentful Paint | < 1.5s | Lighthouse |
| Time to Interactive | < 3s | Lighthouse |
| API p95 leitura cache | < 100ms | OpenTelemetry |
| API p95 leitura snapshot | < 300ms | OpenTelemetry |
| API p95 leitura live | < 2s (depende da plataforma) | OpenTelemetry |
| Bundle inicial | <= 300KB gzip | vite-bundle-visualizer |

---

## Observabilidade

| Tipo | Solucao |
|------|---------|
| Logs estruturados | pino (padrao do harness), LOG_LEVEL configuravel |
| Metricas | OpenTelemetry exportando para Grafana Cloud |
| Erros | Sentry com sample_rate 1.0 em prod |
| Auditoria LGPD | Tabela `audit_logs` com acoes sensiveis |

---

## Deploy

| Componente | Destino | Pipeline |
|-----------|---------|----------|
| API (apps/server) | Fly.io | GitHub Actions: build, test, deploy |
| Web (apps/web) | Netlify | GitHub Actions: build, deploy |
| DB | Neon | Migracoes via drizzle-kit no pipeline |
| Secrets | dotenvx | Per-environment, nunca commitados em claro |

---

## Decisoes Tecnicas Vinculantes

1. **Proibido polling no frontend.** Updates ao vivo via SSE.
2. **Proibido alert()/confirm()/prompt().** Sempre modal proprio com Radix Dialog.
3. **Proibido mock no banco em teste de integracao.** Usar Postgres real em container.
4. **Tokens OAuth nunca trafegam ao frontend.**
5. **Todas as queries de dominio filtram por `user_id` no servidor.**
6. **Cookies de sessao sao HTTP-only obrigatoriamente.**
7. **Sprints subsequentes devem adicionar spec incremental — nunca reescrever.**

---

## Rastreabilidade

| Decisao | Requisitos |
|---------|-----------|
| Stack Node+Hono+React | OSD050-OSD054 |
| Postgres + Drizzle | OSD020, OSD021, RNF020 |
| Lucia + cookie HTTP-only | OSD001-OSD005, RNF001, RNF002 |
| AES-256-GCM para tokens | RNF010, RNF011 |
| SSE para realtime | RNF060 |
| Estrategia Live/Cache/Saved/Demo | OSD040-OSD044, RNF040-RNF042 |
| Cripto key rotation | RNF010 |
| Rate limit + headers seguros | RNF003, OSD022 |
