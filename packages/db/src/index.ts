import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

export type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
export { schema };

function createDb(url: string) {
  const client = postgres(url);
  return drizzle(client, { schema });
}

export type Db = ReturnType<typeof createDb>;

let _db: Db | undefined;

export function getDb(): Db {
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("DATABASE_URL is required");
  if (!_db) _db = createDb(url);
  return _db;
}

export { createDb };
export { encrypt, decrypt } from "./crypto.js";
