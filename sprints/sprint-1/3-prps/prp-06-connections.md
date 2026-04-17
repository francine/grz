# PRP-06 — Conexoes Externas e Gestao de Tokens OAuth

## Objetivo

Implementar a central de integracoes OAuth do GRZ: registry de providers, fluxo de connect/callback por plataforma, persistencia cifrada de tokens via `oauth_token_versions`, refresh automatico com backoff, revogacao/desconexao, badge de ultimo sync e conexao manual do WhatsApp via credenciais da Evolution API.

Referencias: `grz-connections.md` completo; `grz-requirements.md` OSD040-OSD055, RNF030-RNF036; `grz-user-stories.md` US008-US013.

## Execution Mode

`implementar`

## Escopo

### Provider Registry (`apps/server/src/providers`)

Definir interface `OAuthProvider` com:
```ts
interface OAuthProvider {
  key: PlatformEnum;
  authorizationUrl(state: string, redirectUri: string): string;
  exchangeCode(code: string, redirectUri: string): Promise<TokenSet>;
  refresh(refreshToken: string): Promise<TokenSet>;
  revoke(accessToken: string): Promise<void>;
  scopes: string[];
}
```

Implementar 5 providers OAuth: `google_business`, `youtube`, `google_ads`, `instagram` (Meta), `meta_ads`. Todos leem `CLIENT_ID/CLIENT_SECRET` de env. Escopos conforme matriz em `grz-requirements.md`.

`whatsapp` NAO e OAuth — implementar provider `ManualCredentialsProvider` que aceita `{ baseUrl, apiKey, instanceName }` via form.

### Backend — Endpoints

| Metodo | Rota | Descricao |
|--------|------|-----------|
| GET | `/api/v1/connections` | Lista conexoes do user com status e last_sync_at |
| GET | `/api/v1/connections/:platform/start` | Gera state, redireciona para provider OAuth |
| GET | `/api/v1/connections/:platform/callback` | Troca code, cifra tokens, persiste, audit_log, redireciona `/conexoes?ok=1` |
| POST | `/api/v1/connections/whatsapp` | Recebe credenciais manuais, valida com ping, cifra e persiste |
| DELETE | `/api/v1/connections/:platform` | Revoga no provider (se suportado), marca `status=disconnected`, audit_log |
| POST | `/api/v1/connections/:platform/reconnect` | Forca reinicio do fluxo |

### Refresh Automatico

- Servico `TokenRefresher` em `apps/server/src/providers/refresher.ts`
- Trigger on-demand: quando `getValidToken(connectionId)` detecta `expires_at - now < 5min`, executa refresh
- Backoff exponencial em caso de falha: 1min → 5min → 15min → mark `status=refresh_failed`
- Cada refresh grava nova linha em `oauth_token_versions` (nunca atualiza a existente)
- Revogacao: insere linha final com `access_token=null, revoked_at=now`

### Frontend — `/conexoes`

- Grid responsivo de `<ConnectionCard>` (uma por plataforma na wave 1)
- Estados: `disconnected` (CTA "Conectar"), `connected` (badge verde + "Desconectar" + "Reconectar"), `refresh_failed` (badge vermelho + "Reconectar"), `demo` (badge azul)
- Modal proprio (Radix Dialog) para WhatsApp pedindo os 3 campos
- Toast de sucesso/erro ao retornar com `?ok=1` ou `?error=...`
- Exibir `DataSourceBadge` do ultimo sync quando `connected` (usa `last_sync_at`)

## Features Atomicas

| ID | Feature |
|----|---------|
| F-CX-01 | Interface OAuthProvider + registry + providers Google (business, youtube, ads) |
| F-CX-02 | Providers Meta (instagram, meta_ads) |
| F-CX-03 | Endpoints connect/callback/list/delete/reconnect |
| F-CX-04 | TokenRefresher + getValidToken + backoff |
| F-CX-05 | Provider manual do WhatsApp + endpoint POST + validacao |
| F-CX-06 | Pagina `/conexoes` com cards, modais, toasts |

## Limites

- NAO consumir as APIs de cada plataforma aqui (so auth); consumo real e responsabilidade dos PRPs de modulos (fora desta wave)
- NAO implementar OAuth de TikTok, Twitter, LinkedIn nesta wave
- NAO persistir tokens sem cifra
- NAO expor `access_token`/`refresh_token` em nenhum endpoint de leitura
- NAO implementar scheduler de refresh periodico (on-demand e suficiente nesta wave)

## Dependencias

PRP-01, PRP-02 (tabelas e cripto), PRP-03 (auth), PRP-04 (shell), PRP-05 (envelope `last_sync_at`)

## Criterios de Aceite

- [ ] `GET /connections` retorna 6 plataformas, cada uma com status
- [ ] Fluxo OAuth Google Business completo persiste linha em `oauth_token_versions` cifrada
- [ ] `DELETE /connections/google_business` marca `status=disconnected` e chama revogacao
- [ ] Token proximo do vencimento gera refresh automatico e nova linha de versao
- [ ] `POST /connections/whatsapp` com credenciais invalidas retorna 400 e nao persiste
- [ ] Tela `/conexoes` reflete estado correto apos conectar/desconectar
- [ ] Nenhuma resposta de API inclui campos `encrypted_*` ou tokens em texto claro
- [ ] `audit_logs` grava `platform_connected` e `platform_disconnected`

## Rastreabilidade

Atende: D-006, D-011, CX-01 a CX-06 de `grz-connections.md`.
