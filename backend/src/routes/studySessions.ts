import { Router, Request, Response } from "express";
import { pool } from "../config/database";

const router = Router();

const isValidId = (id: unknown): id is string => {
  return (
    typeof id === "string" &&
    /^[1-9]\d*$/.test(id)
  );
};

// Tarkistetaan kirjautuminen kaikilla reiteillä.
router.use((req: Request, res: Response, next) => {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "Unauthorized"
    });
  }

  next();
});

// POST: Aloitetaan uusi opiskelusessio.
router.post("/start", async (req: Request, res: Response) => {
  try {
    const userId = req.session.userId;
    const { task_id } = req.body ?? {};

    if (
      task_id !== undefined &&
      task_id !== null &&
      (!Number.isSafeInteger(task_id) || task_id <= 0)
    ) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    // Tarkistetaan, ettei käyttäjällä ole jo aktiivista sessiota.
    const activeSession = await pool.query(
      `SELECT id
       FROM study_sessions
       WHERE user_id = $1
         AND ended_at IS NULL`,
      [userId]
    );

    if (activeSession.rows.length > 0) {
      return res.status(409).json({
        message: "An active study session already exists"
      });
    }

    // Jos tehtävä annettiin, tarkistetaan sen omistajuus.
    if (task_id !== undefined && task_id !== null) {
      const task = await pool.query(
        `SELECT tasks.id
         FROM tasks
         JOIN courses ON tasks.course_id = courses.id
         WHERE tasks.id = $1
           AND courses.user_id = $2`,
        [task_id, userId]
      );

      if (task.rows.length === 0) {
        return res.status(404).json({
          message: "Task not found"
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO study_sessions
       (user_id, task_id, started_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       RETURNING *`,
      [userId, task_id ?? null]
    );

    return res.status(201).json(result.rows[0]);

  } catch (error) {
    const dbError = error as { code?: string };

    // PostgreSQL 23505 = yksilöllisyysrajoituksen rikkominen.
    if (dbError.code === "23505") {
      return res.status(409).json({
        message: "An active study session already exists"
      });
    }

    console.error("Start study session error:", error);

    return res.status(500).json({
      message: "Failed to start study session"
    });
  }
});

// GET: Haetaan käyttäjän aktiivinen opiskelusessio.
router.get("/active", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM study_sessions
       WHERE user_id = $1
         AND ended_at IS NULL
       ORDER BY started_at DESC
       LIMIT 1`,
      [req.session.userId]
    );

    return res.status(200).json(
      result.rows[0] ?? null
    );

  } catch (error) {
    console.error("Fetch active session error:", error);

    return res.status(500).json({
      message: "Failed to fetch active session"
    });
  }
});

// POST: Lopetetaan opiskelusessio.
router.post("/:id/stop", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid session ID"
      });
    }

    const result = await pool.query(
      `UPDATE study_sessions
       SET
         ended_at = CURRENT_TIMESTAMP,
         duration_minutes = GREATEST(
           0,
           FLOOR(EXTRACT(EPOCH FROM (
             CURRENT_TIMESTAMP - started_at
           )) / 60)
         )::INTEGER
       WHERE id = $1
         AND user_id = $2
         AND ended_at IS NULL
       RETURNING *`,
      [id, req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Active study session not found"
      });
    }

    return res.status(200).json(result.rows[0]);

  } catch (error) {
    console.error("Stop study session error:", error);

    return res.status(500).json({
      message: "Failed to stop study session"
    });
  }
});

// GET: Haetaan käyttäjän opiskeluhistoria.
router.get("/history", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM study_sessions
       WHERE user_id = $1
       ORDER BY started_at DESC`,
      [req.session.userId]
    );

    return res.status(200).json(result.rows);

  } catch (error) {
    console.error("Fetch study history error:", error);

    return res.status(500).json({
      message: "Failed to fetch study history"
    });
  }
});

// GET: Haetaan tämän viikon opiskelutilastot.
router.get("/weekly", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT
        EXTRACT(ISODOW FROM started_at)::INTEGER AS day_number,
        COALESCE(SUM(
          COALESCE(
            duration_minutes,
            CASE
              WHEN ended_at IS NOT NULL THEN
                EXTRACT(EPOCH FROM (ended_at - started_at)) / 60
              ELSE 0
            END
          )
        ), 0)::INTEGER AS minutes
       FROM study_sessions
       WHERE user_id = $1
         AND started_at >= date_trunc('week', CURRENT_TIMESTAMP)
         AND started_at < date_trunc('week', CURRENT_TIMESTAMP)
           + INTERVAL '7 days'
       GROUP BY day_number
       ORDER BY day_number`,
      [req.session.userId]
    );

    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ];

    const dailyStats = days.map((day, index) => {
      const row = result.rows.find(
        item => Number(item.day_number) === index + 1
      );

      return {
        day,
        minutes: row ? Number(row.minutes) : 0
      };
    });

    const totalMinutes = dailyStats.reduce(
      (sum, day) => sum + day.minutes,
      0
    );

    return res.status(200).json({
      totalMinutes,
      totalHours: Number((totalMinutes / 60).toFixed(2)),
      dailyStats
    });

  } catch (error) {
    console.error("Weekly study statistics error:", error);

    return res.status(500).json({
      message: "Failed to retrieve weekly study statistics"
    });
  }
});

export default router;