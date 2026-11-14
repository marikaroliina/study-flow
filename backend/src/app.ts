import express from "express";
import cors from "cors";
import healthRouter from "./routes/health";
import coursesRouter from "./routes/courses";
import { sessionMiddleware } from "./config/session";
import authRouter from "./routes/auth";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());
app.use(sessionMiddleware);

app.use("/api", healthRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/auth", authRouter);

export default app;