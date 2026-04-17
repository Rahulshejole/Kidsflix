import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

import tmdbRoutes from "./routes/tmdb";
import recommendationRoutes from "./routes/recommendations";
import authRoutes from "./routes/auth";

import { errorHandler } from "./middleware/errorHandler";
import { logger } from "./middleware/logger";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const defaultOrigins = ["http://localhost:8080", "http://localhost:8081"];
const configuredOrigins =
  process.env.FRONTEND_URLS?.split(",").map((origin) => origin.trim()).filter(Boolean) ??
  defaultOrigins;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(logger);

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    allowedOrigins: configuredOrigins,
  });
});

app.use("/api/tmdb", tmdbRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/auth", authRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  console.log(`Allowed CORS origins: ${configuredOrigins.join(", ")}`);
});