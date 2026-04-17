# PRP-08 — Radar de Presenca (SEO Local via Google Places)

## Objetivo

Implementar o modulo de SEO local que permite buscar qualquer negocio pelo nome, exibir nota, quantidade de avaliacoes, completude do perfil, posicionamento no mapa e concorrentes proximos. Usa Google Places API (dados publicos), NAO requer conta conectada pelo usuario-alvo do negocio. Inspirado no https://app.gbpcheck.com.

Referencias: `grz-ui-guide.md` secao Radar de Presenca; `grz-user-stories.md` US017-US018; `grz-requirements.md` OSD070-OSD078.

## Execution Mode

`implementar`

## Escopo

### Backend (`apps/server`)

- `GET /api/v1/radar/search?q=<text>&location=<lat,lng>` — proxy para Google Places Text Search API
- `GET /api/v1/radar/place/:placeId` — Places Details API: nome, endereco, telefone, site, nota, total de reviews, horarios, fotos, geometry
- `GET /api/v1/radar/place/:placeId/competitors?radius=<m>` — Nearby Search API filtrando mesma categoria, excluindo o proprio, ordenado por rating desc
- Rate limit: 30 req/min por usuario autenticado (Places e pago)
- Cache curto (15min) por (query, location) e por placeId via `TTLMap` do PRP-05
- `API_KEY_GOOGLE_PLACES` lida de env. Ausencia → endpoints respondem com `source: "demo"` usando fixture de negocios ficticios

### Calculo de completude do perfil

Score 0-100 com pesos:
- Nome (5), Endereco (10), Telefone (10), Site (10), Categoria (5), Horario (15), Fotos (>=3 = 15), Reviews (>=10 = 15), Descricao (15)

Documentar formula em `apps/server/src/radar/completeness.ts` com testes manuais.

### Frontend (`/radar`)

- Campo de busca no topo ("Ex: Clinica Sorriso Curitiba")
- Em submit: chama `/radar/search`, exibe lista de resultados (cards com nome, endereco, nota, total reviews)
- Clicar abre `<PlaceDetail>` com:
  - Header: nome, categoria, nota grande, reviews totais
  - `CompletenessMeter` com barra circular + itens faltantes em lista
  - Mapa (componente leve com `leaflet` + `react-leaflet`) com pin do negocio
  - Card "Concorrentes proximos" (top 5 por rating num raio de 2km) com nota comparada
  - `DataSourceBadge` em cada secao
- Estado vazio: nenhuma busca feita → EmptyState com exemplos clicaveis
- Responsivo: detalhe e mapa empilhados em mobile

### Privacidade

- Buscas NAO sao associadas ao usuario em `audit_logs` alem de contagem agregada (RNF045)
- Resultados NAO sao persistidos alem do TTL de cache

## Features Atomicas

| ID | Feature |
|----|---------|
| F-RD-01 | Endpoint `/radar/search` + `/radar/place/:id` + cache |
| F-RD-02 | Endpoint `/radar/place/:id/competitors` + filtros |
| F-RD-03 | Calculo de completude + testes manuais |
| F-RD-04 | Pagina `/radar` com busca + lista de resultados |
| F-RD-05 | `<PlaceDetail>` com header + CompletenessMeter + mapa |
| F-RD-06 | Card de concorrentes + fixture demo |

## Limites

- NAO implementar analise de reviews por NLP
- NAO implementar mapas custom de heatmap de posicionamento (fica para sprint futuro)
- NAO permitir CRUD do perfil (so leitura via Places)
- NAO armazenar no banco os resultados de busca (apenas cache em memoria)
- NAO adicionar lead capture do concorrente (aguarda produto validar)

## Dependencias

PRP-01, PRP-03 (auth), PRP-04 (shell), PRP-05 (envelope + TTL)

## Criterios de Aceite

- [ ] Busca por "Pizzaria" retorna lista com >= 1 resultado (live se chave presente, demo caso contrario)
- [ ] Detalhe de um place mostra nome, nota, endereco e `CompletenessMeter`
- [ ] `CompletenessMeter` com negocio demo sem telefone subtrai 10 pontos
- [ ] Concorrentes proximos excluem o proprio placeId
- [ ] Sem `API_KEY_GOOGLE_PLACES`, todos os endpoints retornam `source: "demo"`
- [ ] 31a requisicao em 1 minuto recebe 429
- [ ] Mapa renderiza pin na coordenada correta
- [ ] Responsivo em <= 768px sem overflow horizontal

## Rastreabilidade

Atende: D-010, US017-US018, OSD070-OSD078.
