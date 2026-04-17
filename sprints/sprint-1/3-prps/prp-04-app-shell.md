# PRP-04 — Design System, App Shell e Componentes Base

## Objetivo

Implementar o shell visual do GRZ fielmente ao prototipo (https://fabio-ia-app.netlify.app): tokens CSS, sidebar fixa com gradiente roxo-ciano, topbar, grid responsivo, componentes base reutilizaveis (Card, Button, Input, Badge, DataSourceBadge, EmptyState, Skeleton, Toast). Entregar menu com todos os 14 modulos navegando para stubs das paginas.

Referencias: `grz-ui-guide.md` completo; `grz-design.md` secao Topologia Frontend.

## Execution Mode

`implementar`

## Escopo

### Tokens e Tema

- Criar `packages/ui/src/tokens.css` com todas as variaveis de `grz-ui-guide.md` secao Tokens de Design
- Preset Tailwind em `packages/ui/tailwind.preset.ts` com cores semanticas mapeadas
- Tipografia Inter carregada via `@fontsource-variable/inter`
- Modo escuro por padrao (fundo `#080d19`)

### Componentes Base (`packages/ui`)

| Componente | API principal |
|------------|---------------|
| `Button` | `variant: primary \| ghost \| danger`, `size: sm \| md \| lg` |
| `Card` | `padded?`, slot `header/footer` |
| `Input` / `Textarea` | props nativos + label |
| `Badge` | `tone: success \| warning \| info \| danger \| neutral` |
| `DataSourceBadge` | `source: live \| saved \| demo`, `timestamp?` → mapeia para tone+texto conforme `grz-ui-guide.md` |
| `EmptyState` | `title`, `description`, `cta` |
| `Skeleton` | bloco animado com pulse |
| `Toast` | via Radix Toast, contexto global |
| `Modal` | via Radix Dialog (PROIBIDO alert/confirm) |
| `Sidebar` | logo GRZ, itens de menu, ativo via TanStack Router |
| `Topbar` | avatar do usuario, logout, titulo da pagina |

### Shell (`apps/web`)

- Layout root em `routes/_app.tsx` com grid `[sidebar 240px] [main 1fr]`, responsivo: em mobile sidebar colapsada em drawer
- Definicao do menu em `src/config/navigation.ts` com os 14 modulos (cada um → rota stub)
- Rotas stub que renderizam EmptyState com link para Conexoes Externas: `/`, `/radar`, `/google-meu-negocio`, `/instagram`, `/youtube`, `/trafego-pago`, `/atendimento-ia`, `/whatsapp`, `/ideias`, `/pesquisa-viral`, `/calendario`, `/habilidades`, `/relatorios`, `/conexoes`, `/configuracoes`
- Breadcrumbs simples no topo de `_app`
- Rodape fixo com links "Termos" / "Privacidade"

### Acessibilidade

- Todos os botoes com `aria-label` ou texto
- Contraste minimo 4.5:1 para texto sobre surface
- Focus ring visivel via `focus-visible`
- Navegacao por teclado na sidebar

## Features Atomicas

| ID | Feature |
|----|---------|
| F-SH-01 | Tokens CSS + Tailwind preset + Inter |
| F-SH-02 | Componentes base: Button, Card, Input, Badge, Skeleton |
| F-SH-03 | DataSourceBadge + EmptyState + Toast + Modal |
| F-SH-04 | Sidebar + Topbar + layout `_app` responsivo |
| F-SH-05 | Config de navegacao (14 itens) + rotas stub |
| F-SH-06 | Rodape com links legais + breadcrumbs |

## Limites

- NAO implementar logica de dados (consumidores das paginas — outros PRPs)
- NAO implementar theming claro (so dark)
- NAO adicionar graficos (ficam nos PRPs de modulos que usarem)
- NAO duplicar componentes shadcn em apps — sempre em `packages/ui`
- NAO usar `alert()`, `confirm()`, `prompt()` — sempre Radix Dialog

## Dependencias

PRP-01 (scaffold)

## Criterios de Aceite

- [ ] `apps/web` em `/` mostra sidebar com gradiente roxo→ciano e 14 itens
- [ ] Clicar em cada item muda a rota sem reload
- [ ] Em viewport <= 768px a sidebar colapsa em drawer acionado por botao
- [ ] `DataSourceBadge source="live"` renderiza verde "Ao vivo"
- [ ] `DataSourceBadge source="saved"` renderiza amarelo com timestamp formatado (`"Salvo ha 2h"`)
- [ ] `DataSourceBadge source="demo"` renderiza azul "Demo"
- [ ] `npm run typecheck` passa em `packages/ui` e `apps/web`
- [ ] Nenhum uso de `alert/confirm/prompt` no codigo

## Rastreabilidade

Atende: D-008, D-016 (responsividade), componentes descritos em `grz-ui-guide.md`.
