import "@dotenvx/dotenvx/config";
import { Hono } from "hono";
import { serve } from "@hono/node-server";

const app = new Hono();

app.get("/health", (c) => {
  return c.json({
    ok: true,
    version: process.env["npm_package_version"] ?? "0.1.0",
    env: process.env["NODE_ENV"] ?? "development",
  });
});

const port = Number(process.env["PORT"] ?? 8080);

serve({ fetch: app.fetch, port }, () => {
  console.log(`Server running on http://localhost:${port}`);
});

export { app };
