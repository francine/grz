# PRP-01 — Scaffold do Monorepo e Infraestrutura Base

## Objetivo

Criar o esqueleto tecnico do GRZ seguindo o stack definido em `2-specs/grz-design.md`. Entregar um monorepo npm workspaces com apps/server (Hono), apps/web (Vite+React+TanStack Router), packages/db (Drizzle), packages/ui (Radix+CVA+Tailwind), packages/shared (tipos Zod), tooling (tsup, TypeScript strict, typecheck, dev), docker-compose com Postgres + Redis, e arquivos .env encriptados via dotenvx.

Referencias: `grz-design.md` secoes Stack, Topologia, Ambientes; `grz-requirements.md` RNF007, RNF010.

## Execution Mode

`implementar`

## Escopo

- Raiz do monorepo: `package.json` com workspaces `apps/*` e `packages/*`, scripts `build`, `typecheck`, `dev:all`, `db:migrate`, `db:push`.
- `apps/server` — Hono HTTP server com rota `GET /health` retornando `{ ok: true, version, env }`. Build via tsup. Porta padrao 8080.
- `apps/web` — Vite+React 19+TanStack Router com uma rota `/` exibindo "GRZ". Tailwind configurado com tokens de `grz-ui-guide.md`. Build via vite. Porta padrao 5173.
- `packages/db` — Drizzle config (pg), export de `db` client, diretorio `migrations/` vazio, script `db:push` e `db:migrate`.
- `packages/ui` — stub com Tailwind preset compartilhado e export vazio.
- `packages/shared` — stub com Zod re-export e alias `@workspace/shared`.
- `docker-compose.yml` na raiz com servicos `postgres:15` (porta 5432) e `redis:7` (porta 6379), volumes nomeados.
- `.env.example` documentando todas as variaveis (DATABASE_URL, REDIS_URL, GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, APP_URL, SERVER_URL, ENC_KEY, SESSION_SECRET, ANTHROPIC_API_KEY).
- `.env.keys` e `.env` via dotenvx (ver skill `enc-encryption`).
- `tsconfig.base.json` na raiz com `strict`, `noUncheckedIndexedAccess`, target ES2022, module ESNext, bundler resolution.
- CI minimo (opcional): apenas garantir `npm run typecheck` rodando em todos os pacotes.

## Features Atomicas

| ID | Feature | Escopo de uma sessao |
|----|---------|----------------------|
| F-SC-01 | Raiz do monorepo | `package.json`, `tsconfig.base.json`, `.gitignore`, `.nvmrc`, scripts raiz |
| F-SC-02 | `apps/server` Hono base | tsup config, `src/index.ts` com app Hono, rota /health, loader de env via dotenvx |
| F-SC-03 | `apps/web` Vite base | vite.config, TanStack Router setup, Tailwind config com tokens `grz-ui-guide.md`, rota `/` |
| F-SC-04 | `packages/db` | drizzle.config.ts, client pg, scripts migrate/push, README minimo |
| F-SC-05 | `packages/ui` + `packages/shared` | stubs exportaveis, Tailwind preset compartilhado |
| F-SC-06 | Docker compose + .env | docker-compose.yml, .env.example, integracao dotenvx |

## Limites

- NAO implementar autenticacao (PRP-03)
- NAO criar schema de tabelas (PRP-02)
- NAO criar sidebar/shell (PRP-04)
- NAO adicionar providers OAuth externos
- NAO configurar deploy (CI/CD real fica para sprint futuro)

## Dependencias

Nenhuma. Este PRP e o bloqueador raiz.

## Criterios de Aceite

- [ ] `npm install` na raiz instala todas as dependencias sem erro
- [ ] `npm run typecheck` passa em todos os workspaces
- [ ] `docker compose up -d` sobe postgres e redis com sucesso
- [ ] `npm run dev` em `apps/server` responde em `GET /health` com JSON
- [ ] `npm run dev` em `apps/web` serve a pagina `/` com fundo `#080d19`
- [ ] `.env.example` cobre todas as variaveis listadas em Escopo
- [ ] Nao ha `any` implicito em nenhum arquivo

## Rastreabilidade

Atende: D-001, D-008 (base de tokens), RNF010, RNF023.
