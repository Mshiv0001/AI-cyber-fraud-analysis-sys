import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./lib/auth.js";

const app = new Hono();

app.use(
  "/api/auth/*",
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ],
    allowHeaders: ["Content-Type", "Authorization", "x-captcha-response", "X-Turnstile-Token"],
    allowMethods: ["POST", "GET", "OPTIONS"],
    credentials: true,
  })
);

app.get("/health", (c) => {
  return c.json({ status: "ok", service: "fraudguard-auth-service" });
});

app.on(["POST", "GET"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

const port = Number(process.env.AUTH_PORT || 3001);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`FraudGuard Auth Service listening on http://localhost:${info.port}`);
});
