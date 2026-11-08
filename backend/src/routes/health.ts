import { Router } from "express";
import { pool } from "../config/database";

const router = Router();

router.get("/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      status: "OK",
      message: "Study Flow backend is working!",
      database: "Connected",
      time: result.rows[0].now
    });

  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed"
    });
  }
});

export default router;