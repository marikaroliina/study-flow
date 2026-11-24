import { Router, Request, Response } from "express";
import { pool } from "../config/database";

const router = Router();

// Kaikki Dashboard-reitit vaativat kirjautumisen.
router.use((req: Request, res: Response, next) => {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "Not authenticated"
    });
  }

  next();
});

// GET: Haetaan kirjautuneen käyttäjän Dashboard-yhteenveto.
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = req.session.userId;

    const result = await pool.query(
      `SELECT
        (
          SELECT COUNT(*)
          FROM courses
          WHERE user_id = $1
        )::INTEGER AS total_courses,

        (
          SELECT COUNT(*)
          FROM tasks
          JOIN courses ON tasks.course_id = courses.id
          WHERE courses.user_id = $1
        )::INTEGER AS total_tasks,

        (
          SELECT COUNT(*)
          FROM tasks
          JOIN courses ON tasks.course_id = courses.id
          WHERE courses.user_id = $1
            AND tasks.status = 'completed'
        )::INTEGER AS completed_tasks,

        (
          SELECT COUNT(*)
          FROM tasks
          JOIN courses ON tasks.course_id = courses.id
          WHERE courses.user_id = $1
            AND tasks.status IS DISTINCT FROM 'completed'
        )::INTEGER AS pending_tasks,

        (
          SELECT COUNT(*)
          FROM tasks
          JOIN courses ON tasks.course_id = courses.id
          WHERE courses.user_id = $1
            AND tasks.status IS DISTINCT FROM 'completed'
            AND tasks.due_date < CURRENT_DATE
        )::INTEGER AS overdue_tasks`,

      [userId]
    );

    const stats = result.rows[0];

    const totalTasks = Number(stats.total_tasks);
    const completedTasks = Number(stats.completed_tasks);

    const progress = totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

    // Haetaan viisi seuraavaa määräaikaa.
    const deadlines = await pool.query(
      `SELECT
        tasks.id,
        tasks.title,
        TO_CHAR(tasks.due_date, 'YYYY-MM-DD') AS due_date,
        tasks.status,
        courses.id AS course_id,
        courses.name AS course_name
       FROM tasks
       JOIN courses ON tasks.course_id = courses.id
       WHERE courses.user_id = $1
         AND tasks.status IS DISTINCT FROM 'completed'
         AND tasks.due_date >= CURRENT_DATE
       ORDER BY tasks.due_date ASC, tasks.id ASC
       LIMIT 5`,
      [userId]
    );

    return res.status(200).json({
      totalCourses: Number(stats.total_courses),
      totalTasks,
      completedTasks,
      pendingTasks: Number(stats.pending_tasks),
      overdueTasks: Number(stats.overdue_tasks),
      progress,
      upcomingDeadlines: deadlines.rows
    });

  } catch (error) {
    console.error("Dashboard fetch error:", error);

    return res.status(500).json({
      message: "Failed to fetch dashboard data"
    });
  }
});

export default router;