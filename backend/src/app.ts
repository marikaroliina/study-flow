import express from "express";
import cors from "cors";
import healthRouter from "./routes/health";
import coursesRouter from "./routes/courses";
import { sessionMiddleware } from "./config/session";
import authRouter from "./routes/auth";
import studySessionsRouter from "./routes/studySessions";
import tasksRouter from "./routes/tasks";
import dashboardRouter from "./routes/dashboard";

const app = express();

app.use(
  cors({
    origin: [ "http://localhost:5173",
            "http://localhost:5174", ],
    credentials: true
  })
);

app.use(express.json());
app.use(sessionMiddleware);

app.use("/api", healthRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/auth", authRouter);
app.use("/api/study-sessions", studySessionsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/dashboard", dashboardRouter);

export default app;