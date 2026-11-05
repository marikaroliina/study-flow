import express from "express";
import cors from "cors";
import healthRouter from "./routes/health";
import coursesRouter from "./routes/courses";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", healthRouter);
app.use("/api/courses", coursesRouter);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Study Flow backend running on port ${PORT}`);
});