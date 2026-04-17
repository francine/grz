# @grz/db

Drizzle ORM + PostgreSQL client for the GRZ monorepo.

## Usage

```ts
import { getDb } from "@grz/db";
const db = getDb();
```

Requires `DATABASE_URL` environment variable (postgres connection string).

## Scripts

```bash
npm run db:push     # push schema to database (dev)
npm run db:migrate  # run pending migrations (prod)
```
