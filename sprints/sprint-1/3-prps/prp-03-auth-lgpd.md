# PRP-03 — Autenticacao Google OAuth e LGPD

## Objetivo

Implementar o fluxo de login exclusivo via Google OAuth 2.0, sessao Lucia em cookie HTTP-only, consentimento LGPD no primeiro acesso, exportacao de dados pessoais e exclusao de conta com auditoria. Todas as rotas da aplicacao devem ser protegidas.

Referencias: `grz-auth.md` completo; `grz-user-stories.md` US001-US007; `grz-requirements.md` OSD001-OSD007, RNF001-RNF004.

## Execution Mode

`implementar`

## Escopo

### Backend (`apps/server`)

- `GET /api/v1/auth/google/start` — gera `state` aleatorio, armazena em cookie `grz_oauth_state`, redireciona para Google
- `GET /api/v1/auth/google/callback` — valida `state`, troca code por tokens, upsert em `users`, cria sessao Lucia, redireciona `/` (novo usuario → `/consent`)
- `POST /api/v1/auth/logout` — invalida sessao, limpa cookie
- `GET /api/v1/me` — retorna perfil do usuario atual
- Middleware `requireAuth` aplicado em todas as rotas `/api/v1/*` exceto `/auth/*`, `/health`, `/public/*`
- `POST /api/v1/consent` — registra aceite em `consent_records` com `ip` e `user_agent`, emite `audit_log`
- `GET /api/v1/me/export` — retorna JSON com todos os dados do usuario (users, consent, connections sem tokens decifrados, snapshots, ideas, calendar)
- `DELETE /api/v1/me` — confirma com body `{ confirm: "DELETE" }`, cascata em todas as tabelas, escreve `audit_log` com `action=account_deleted` em uma tabela de auditoria imutavel separada (log append-only)

### Frontend (`apps/web`)

- `/login` — botao "Entrar com Google" que chama `/api/v1/auth/google/start`, links para Termos e Politica
- `/consent` — modal/tela com checkbox obrigatoria, aceita chama `POST /consent`, redireciona para `/`
- Route guard que redireciona nao-autenticados para `/login`
- `/configuracoes/privacidade` — pagina com botoes "Exportar dados" e "Excluir minha conta" (este com modal de confirmacao digitando `DELETE`)
- Placeholder de paginas `/termos` e `/privacidade` com textos-base de LGPD (podem ser estaticas)

### Seguranca

- Cookie de sessao: `HttpOnly`, `SameSite=Lax`, `Secure` em producao, path `/`, TTL 30 dias renovavel
- `state` OAuth: 32 bytes aleatorios, TTL 10 minutos, cookie separado `HttpOnly`
- `client_secret` nunca exposto no frontend
- CSRF: todas as rotas `POST/DELETE` exigem header `X-Requested-With: grz-web` ou verificam Origin
- Rate limit basico em `/auth/google/start` (ex: 10/min por IP)

## Features Atomicas

| ID | Feature |
|----|---------|
| F-AU-01 | Rota `/auth/google/start` + `/callback` + upsert users |
| F-AU-02 | Sessao Lucia + middleware `requireAuth` + `GET /me` + logout |
| F-AU-03 | Pagina `/login` e route guard no frontend |
| F-AU-04 | Fluxo de consentimento (backend + tela `/consent`) |
| F-AU-05 | Exportacao `GET /me/export` + botao na UI |
| F-AU-06 | Exclusao de conta com auditoria imutavel + modal |
| F-AU-07 | Paginas estaticas de Termos e Privacidade |

## Limites

- NAO implementar 2FA nem email/senha
- NAO implementar gestao multi-device de sessoes
- NAO persistir tokens do Google longamente (apenas para criar o perfil — nao e conexao de plataforma)
- NAO implementar consent granular por plataforma (so o consent geral)
- NAO implementar revogacao de tokens Google externos aqui (fica em PRP-06)

## Dependencias

PRP-01 (scaffold), PRP-02 (schema)

## Criterios de Aceite

- [ ] Acessar `/dashboard` sem login redireciona para `/login`
- [ ] Fluxo completo OAuth cria user + session + audit_log `login`
- [ ] Primeiro login de um user novo abre `/consent` ate aceite
- [ ] `POST /consent` grava linha em `consent_records` com versao atual dos termos
- [ ] `GET /me/export` retorna JSON com todos os dados (sem tokens cifrados decodificados)
- [ ] `DELETE /me` com `confirm !== "DELETE"` retorna 400
- [ ] `DELETE /me` bem sucedido remove user e dependentes (cascade) e mantem `audit_logs` anonimo
- [ ] Cookie de sessao possui flags `HttpOnly`, `SameSite=Lax`, expira em 30 dias

## Rastreabilidade

Atende: D-002, D-007, OSD001-OSD007, AU-01 a AU-07, US001-US007.
