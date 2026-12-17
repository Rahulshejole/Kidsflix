import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import { extname, resolve } from "node:path";

import tmdbRoutes from "./routes/tmdb";
import recommendationRoutes from "./routes/recommendations";
import authRoutes from "./routes/auth";

import { APIError, errorHandler } from "./middleware/errorHandler";
import { rateLimit } from "./middleware/rateLimit";
import { logger } from "./middleware/logger";

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const localPreview = process.env.KIDSFLIX_LOCAL_PREVIEW === "1";
const serveFrontend = localPreview || process.env.KIDSFLIX_SERVE_FRONTEND === "1";
const previewUrl = "http://127.0.0.1:" + PORT;
const frontendDir = resolve(__dirname, "../../dist");
const trustedProxyHops = Number(process.env.TRUST_PROXY_HOPS);
app.disable("x-powered-by");
if (Number.isSafeInteger(trustedProxyHops) && trustedProxyHops > 0) {
  app.set("trust proxy", trustedProxyHops);
}

const defaultOrigins = [
  "http://localhost:8080", "http://localhost:8081",
  "http://127.0.0.1:8080", "http://127.0.0.1:8081",
];
const rawConfiguredOrigins =
  process.env.FRONTEND_URLS?.trim() || process.env.FRONTEND_URL?.trim() || "";
const parsedOrigins = rawConfiguredOrigins
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const configuredOrigins = process.env.NODE_ENV === "production"
  ? parsedOrigins
  : [...new Set([...defaultOrigins, ...parsedOrigins])];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin) || (localPreview && origin === previewUrl)) {
        callback(null, true);
        return;
      }

      callback(new APIError(403, "Origin not allowed"));
    },
    credentials: true,
  })
);

app.use("/api/tmdb", rateLimit(180));
app.use("/api/recommendations", rateLimit(30));
app.use("/api/auth", rateLimit(30));
app.use(express.json({ limit: "16kb" }));
app.use(logger);

if (!serveFrontend && process.env.NODE_ENV !== "production") {
  app.get("/", (_req: Request, res: Response) => {
    res.redirect(parsedOrigins[0] || defaultOrigins[0]);
  });
}

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
  });
});

app.use("/api/tmdb", tmdbRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/auth", authRoutes);

if (serveFrontend) {
  app.use(express.static(frontendDir));
  app.get("*", (req, res, next) => {
    if (/^\/api(?:\/|$)/i.test(req.path) || req.path.includes("/.") || extname(req.path) || !req.accepts("html")) {
      return next();
    }
    res.sendFile(resolve(frontendDir, "index.html"));
  });
}

app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.use(errorHandler);

export { app };

if (require.main === module) {
  const host = localPreview ? "127.0.0.1" :
    process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
  app.listen(PORT, host, () => {
    console.log(localPreview ? "KidsFlix preview: " + previewUrl : "Backend running on port " + PORT);
    console.log("Allowed CORS origins:", configuredOrigins.join(", "));
  });
}
