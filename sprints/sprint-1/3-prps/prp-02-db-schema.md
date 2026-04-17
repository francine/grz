# PRP-02 — Schema de Banco e Camada Criptografica

## Objetivo

Implementar em `packages/db` o modelo relacional definido em `grz-er.md` com Drizzle ORM, migracoes versionadas, utilitarios de criptografia AES-256-GCM para tokens OAuth, e seeds de demonstracao. Garantir isolamento multi-tenant por `user_id` em todas as tabelas aplicaveis.

Referencias: `grz-er.md`, `grz-design.md` secao Cripto, `grz-requirements.md` RNF004, RNF005, RNF006.

## Execution Mode

`implementar`

## Escopo

### Tabelas (conforme `grz-er.md`)

1. `users` — perfil Google OAuth (id uuid PK, google_sub unique, email, name, picture_url, created_at, last_login_at, deleted_at soft delete)
2. `sessions` — sessoes Lucia (id, user_id FK, expires_at)
3. `consent_records` — aceite LGPD (user_id, version, accepted_at, ip, user_agent)
4. `platform_connections` — integracao por plataforma (user_id, platform enum, status, last_sync_at, scopes, external_account_id)
5. `oauth_token_versions` — historico versionado de tokens cifrados (connection_id FK, version, encrypted_access_token, encrypted_refresh_token, expires_at, created_at)
6. `metric_snapshots` — ultimos dados conhecidos (user_id, platform, kind, payload jsonb, captured_at)
7. `content_ideas` — ideias geradas (user_id, title, format, theme, hook, urgency, created_at)
8. `content_calendar_items` — calendario (user_id, platform, scheduled_at, title, body, status)
9. `audit_logs` — auditoria (user_id, action enum, details jsonb, created_at)

### Index e constraints

- FK `user_id` em 8 tabelas com `ON DELETE CASCADE`
- Index em `(user_id, platform)` em `platform_connections`, `metric_snapshots`
- Index em `(user_id, scheduled_at)` em `content_calendar_items`
- UNIQUE `(user_id, platform)` em `platform_connections`
- Enum `platform`: `google_business`, `youtube`, `google_ads`, `instagram`, `meta_ads`, `whatsapp`
- Enum `audit_action`: `consent_given`, `login`, `logout`, `platform_connected`, `platform_disconnected`, `data_exported`, `account_deleted`

### Cripto

- Modulo `packages/db/src/crypto.ts` com funcoes `encrypt(plaintext: string): string` e `decrypt(ciphertext: string): string`
- Algoritmo AES-256-GCM, chave lida de `ENC_KEY` (32 bytes base64), formato `<iv_b64>.<authTag_b64>.<ciphertext_b64>`
- Validacao: chave invalida lanca erro na inicializacao, nunca em runtime por request

### Seeds

- Script `db:seed-demo` cria user `demo@grz.local` e 1 `platform_connection` por plataforma em status `demo` com `metric_snapshots` populados a partir das fixtures (refatoradas em PRP-05)

## Features Atomicas

| ID | Feature |
|----|---------|
| F-DB-01 | Schema Drizzle: users, sessions, consent_records, audit_logs |
| F-DB-02 | Schema Drizzle: platform_connections, oauth_token_versions |
| F-DB-03 | Schema Drizzle: metric_snapshots, content_ideas, content_calendar_items |
| F-DB-04 | Cripto AES-256-GCM + testes manuais |
| F-DB-05 | Migracao inicial + script db:push + db:migrate |
| F-DB-06 | Seed de demonstracao (usuario demo + snapshots) |

## Limites

- NAO implementar a logica de refresh de token (PRP-06)
- NAO implementar endpoints HTTP (outros PRPs)
- NAO usar Row Level Security do Postgres nesta wave (fica como RNF futuro)
- NAO criar fixtures de modulos aqui — consumir as fixtures de PRP-05

## Dependencias

PRP-01 (scaffold)

## Criterios de Aceite

- [ ] `npm run db:push` aplica o schema em Postgres vazio
- [ ] `npm run db:migrate` aplica migracoes versionadas
- [ ] Chave `ENC_KEY` ausente ou invalida bloqueia o boot do server com mensagem clara
- [ ] `encrypt(decrypt(x))` e idempotente e produz IVs diferentes por chamada
- [ ] Tentativa de inserir `platform_connection` sem `user_id` falha via constraint
- [ ] `ON DELETE CASCADE` remove todas as linhas dependentes quando um user e deletado

## Rastreabilidade

Atende: D-003, D-007 (infra de auditoria), RNF004, RNF005, RNF006.
