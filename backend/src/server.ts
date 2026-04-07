import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

// Routes
import tmdbRoutes from "./routes/tmdb";
import recommendationRoutes from "./routes/recommendations";
import authRoutes from "./routes/auth";

// Middleware
import { errorHandler } from "./middleware/errorHandler";
import { logger } from "./middleware/logger";

// Load env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:8081", // frontend port
    credentials: true,
  })
);

app.use(express.json());
app.use(logger);

// Health check
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
  });
});

// Routes
app.use("/api/tmdb", tmdbRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/auth", authRoutes);

// 404
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Route not found",
  });
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});