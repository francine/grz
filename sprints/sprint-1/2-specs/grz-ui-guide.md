# GRZ - Guia de UI/UX

Guia visual e de interacao que reproduz fielmente o prototipo em https://fabio-ia-app.netlify.app.

**Principio fundamental**: **toda tela informa explicitamente a origem e atualidade dos dados que exibe.**

---

## Tokens de Design

| Token | Valor | Uso | Exemplo |
|-------|-------|-----|---------|
| `--color-bg` | `#080d19` | Background global | `body { background: var(--color-bg); }` |
| `--color-surface` | `#0f1626` | Cards e paneis | `bg-surface` |
| `--color-surface-2` | `#141c30` | Cards aninhados e inputs | |
| `--color-border` | `#1f2a44` | Bordas sutis | `border border-border` |
| `--color-text` | `#e6ebf5` | Texto primario | |
| `--color-text-muted` | `#8a94ad` | Texto secundario | |
| `--color-accent-purple` | `#7c3aed` | Inicio do gradiente | |
| `--color-accent-cyan` | `#22d3ee` | Fim do gradiente | |
| `--gradient-sidebar` | `linear-gradient(180deg, #7c3aed 0%, #22d3ee 100%)` | Sidebar | |
| `--color-success` | `#22c55e` | Badge "Ao vivo" | |
| `--color-warning` | `#eab308` | Badge "Salvo" | |
| `--color-info` | `#38bdf8` | Badge "Demo" | |
| `--color-danger` | `#ef4444` | Erros, revogacao | |
| `--radius-sm` | 6px | Inputs | |
| `--radius-md` | 10px | Cards | |
| `--radius-lg` | 16px | Modais | |
| `--space-1..8` | 4,8,12,16,24,32,48,64 px | Espacamento | |
| `font-sans` | `Inter, system-ui` | Fonte primaria | |

Definidos em `packages/ui/styles/tokens.css` como `:root` CSS variables + configurados em `tailwind.config.ts`.

---

## Regras de Estilo

Use tokens semanticos, nunca cores literais.

```tsx
✅ <div className="bg-surface border border-border text-text" />
❌ <div className="bg-[#0f1626] border border-[#1f2a44] text-[#e6ebf5]" />
```

Use fonte via token:

```tsx
✅ <h1 className="font-sans text-2xl font-semibold" />
❌ <h1 style={{ fontFamily: "Inter" }} />
```

Dialogos sempre via Radix Dialog — nunca `confirm()`/`alert()`:

```tsx
✅ <Dialog.Root><Dialog.Content>...</Dialog.Content></Dialog.Root>
❌ if (confirm("Apagar?")) { ... }
```

---

## Catalogo de Componentes

### Layout

| Componente | Descricao |
|-----------|-----------|
| `<AppShell>` | Sidebar fixa + conteudo com grid responsivo |
| `<Sidebar>` | Navegacao fixa com gradiente roxo-ciano |
| `<PageHeader>` | Titulo + subtitulo + acoes |
| `<Grid>` | `grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start` |

### Forms

| Componente | Descricao |
|-----------|-----------|
| `<TextField>` | Input com label, hint e erro |
| `<Select>` | Via Radix Select, com trigger tokens |
| `<Checkbox>` | Radix Checkbox estilizado |
| `<DateField>` | Input date com formato pt-BR |

### Acoes

| Componente | Descricao |
|-----------|-----------|
| `<Button variant=...>` | `primary`, `secondary`, `ghost`, `danger` |
| `<IconButton>` | Botao quadrado 36x36 |
| `<LinkButton>` | Estiliza `<a>` como botao |

### Feedback

| Componente | Descricao |
|-----------|-----------|
| `<Toast>` | Sucesso/erro nao-bloqueante |
| `<Skeleton>` | Placeholder de carregamento |
| `<Spinner>` | Loader em botoes |
| `<Banner>` | Informativo no topo (usado para "Modo Demo") |
| `<DataSourceBadge>` | Badge `Ao vivo` | `Salvo <data>` | `Demo` |

### Dados

| Componente | Descricao |
|-----------|-----------|
| `<MetricCard>` | Valor, delta, sparkline |
| `<LineChart>` | Recharts com paleta GRZ |
| `<BarChart>` | Recharts |
| `<DataTable>` | Tabela com sort, paginacao |

### Sobreposicoes

| Componente | Descricao |
|-----------|-----------|
| `<Dialog>` | Radix Dialog com fundo `bg-surface` |
| `<Drawer>` | Via `vaul` para mobile |
| `<Popover>` | Radix Popover |
| `<Tooltip>` | Radix Tooltip |

---

## Templates de Pagina

### Template Dashboard

```tsx
<AppShell>
  <PageHeader title="Dashboard Geral" />
  {isDemo && <Banner variant="info">Modo Demonstracao. Conecte uma conta para ver dados reais.</Banner>}
  <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
    <MetricCard title="Instagram" value="..." source={source} />
    <MetricCard title="YouTube" value="..." source={source} />
    <MetricCard title="Google Meu Negocio" value="..." source={source} />
  </div>
</AppShell>
```

### Template Lista

```tsx
<AppShell>
  <PageHeader title="Conexoes" actions={<Button>Adicionar</Button>} />
  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
    {connections.map(c => <ConnectionCard key={c.id} connection={c} />)}
  </div>
</AppShell>
```

### Template Form (Detalhe)

```tsx
<AppShell>
  <PageHeader title="Editar Agendamento" />
  <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
    <form className="col-span-1 space-y-4 bg-surface p-6 rounded-md border border-border">
      <TextField label="Titulo" />
      <Select label="Plataforma" />
      <DateField label="Data" />
      <div className="flex gap-2">
        <Button variant="primary" type="submit">Salvar</Button>
        <Button variant="ghost" type="button">Cancelar</Button>
      </div>
    </form>
  </div>
</AppShell>
```

---

## Badges de Origem de Dado

| Estado | Label | Cor | Quando |
|--------|-------|-----|--------|
| live | "Ao vivo" | success | Dado buscado da API agora |
| cache | (nao exibido) | - | Mesma origem, transparente |
| saved | "Salvo <relative>" | warning | Snapshot do banco, mostrar idade |
| demo | "Demo" | info | Dados ficticios |

```tsx
<DataSourceBadge source={meta.source} capturedAt={meta.captured_at} />
```

---

## Responsividade

| Breakpoint | Tailwind | Comportamento |
|-----------|----------|--------------|
| `< 768px` | base | Sidebar colapsa, cards em coluna unica, drawer via `vaul` |
| `768-1279` | `md` | 2 colunas, sidebar recolhida por icone |
| `>= 1280` | `xl` | 3 colunas, sidebar expandida |

---

## Acessibilidade (checklist)

- [ ] Contraste AA (>= 4.5:1) entre texto e background
- [ ] Todos os botoes e links tem `aria-label` quando sao so icone
- [ ] Navegacao por teclado funcional em todos os modulos
- [ ] Foco visivel com `ring` tokenizado
- [ ] Dialogos capturam foco e fecham com `Esc`
- [ ] Graficos tem `aria-description` resumindo dados
- [ ] Textos alternativos em imagens de perfil

---

## Rastreabilidade

| Area | Requisitos |
|------|-----------|
| Tokens de design | RNF050-RNF052 |
| Layout shell | OSD050, OSD051 |
| Feedback loading/toast | OSD052 |
| Estado vazio / CTA conectar | OSD053 |
| Navegacao SPA | OSD054 |
| Badge de origem | OSD040 |
| Acessibilidade | RNF053 |
