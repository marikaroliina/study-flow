import { Router, Request, Response } from "express";
import { pool } from "../config/database";

const router = Router();

const VALID_STATUSES = [
  "pending",
  "in_progress",
  "completed"
] as const;

const isValidStatus = (value: unknown): boolean => {
  return (
    typeof value === "string" &&
    VALID_STATUSES.includes(
      value as typeof VALID_STATUSES[number]
    )
  );
};

const isValidId = (id: unknown): id is string => {
  return (
    typeof id === "string" &&
    /^[1-9]\d*$/.test(id)
  );
};

const isValidDate = (value: unknown): value is string => {
  if (typeof value !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const isValidOptionalString = (
  value: unknown,
  maxLength: number
): boolean => {
  return (
    value === undefined ||
    value === null ||
    (
      typeof value === "string" &&
      value.length <= maxLength
    )
  );
};

const isForeignKeyViolation = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23503"
  );
};

// Tarkistetaan kirjautuminen kaikissa reiteissä.
router.use((req: Request, res: Response, next) => {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "Not authenticated"
    });
  }

  next();
});

// GET: Haetaan käyttäjän omat tehtävät.
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT
         tasks.id,
         tasks.course_id,
         tasks.title,
         tasks.description,
         TO_CHAR(tasks.due_date, 'YYYY-MM-DD') AS due_date,
         tasks.priority,
         tasks.status,
         tasks.created_at
       FROM tasks
       JOIN courses ON tasks.course_id = courses.id
       WHERE courses.user_id = $1
       ORDER BY tasks.due_date ASC NULLS LAST, tasks.id ASC`,
      [req.session.userId]
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Fetch tasks error:", error);

    return res.status(500).json({
      message: "Failed to fetch tasks"
    });
  }
});

// GET: Haetaan yksittäinen käyttäjän oma tehtävä.
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    const result = await pool.query(
      `SELECT
         tasks.id,
         tasks.course_id,
         tasks.title,
         tasks.description,
         TO_CHAR(tasks.due_date, 'YYYY-MM-DD') AS due_date,
         tasks.priority,
         tasks.status,
         tasks.created_at
       FROM tasks
       JOIN courses ON tasks.course_id = courses.id
       WHERE tasks.id = $1
         AND courses.user_id = $2`,
      [id, req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Fetch task error:", error);

    return res.status(500).json({
      message: "Failed to fetch task"
    });
  }
});

// POST: Luodaan uusi tehtävä.
router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      course_id,
      title,
      description,
      due_date,
      priority,
      status
    } = req.body ?? {};

    if (
      !Number.isSafeInteger(course_id) ||
      course_id <= 0
    ) {
      return res.status(400).json({
        message: "Valid course ID is required"
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 255
    ) {
      return res.status(400).json({
        message: "Task title is required and must be at most 255 characters"
      });
    }

    if (!isValidOptionalString(description, Infinity)) {
      return res.status(400).json({
        message: "Description must be a string or null"
      });
    }

    if (
      due_date !== undefined &&
      due_date !== null &&
      !isValidDate(due_date)
    ) {
      return res.status(400).json({
        message: "Invalid due date"
      });
    }

    if (!isValidOptionalString(priority, 20)) {
      return res.status(400).json({
        message: "Priority must be a string of at most 20 characters or null"
      });
    }

    if (
      status !== undefined &&
      !isValidStatus(status)
    ) {
      return res.status(400).json({
        message: "Invalid task status. Allowed values: pending, in_progress, completed"
      });
    }

    const course = await pool.query(
      `SELECT id
       FROM courses
       WHERE id = $1 AND user_id = $2`,
      [course_id, req.session.userId]
    );

    if (course.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    const result = await pool.query(
      `INSERT INTO tasks
       (course_id, title, description, due_date, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING
         id,
         course_id,
         title,
         description,
         TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date,
         priority,
         status,
         created_at`,
      [
        course_id,
        title.trim(),
        description ?? null,
        due_date ?? null,
        priority ?? null,
        status ?? "pending"
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      message: "Failed to create task"
    });
  }
});

// PUT: Muokataan käyttäjän omaa tehtävää.
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body ?? {};

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        message: "Invalid request body"
      });
    }

    const allowedFields = [
      "course_id",
      "title",
      "description",
      "due_date",
      "priority",
      "status"
    ];

    const suppliedFields = Object.keys(body);

    if (
      suppliedFields.length === 0 ||
      suppliedFields.some(
        field => !allowedFields.includes(field)
      )
    ) {
      return res.status(400).json({
        message: "Invalid or missing task fields"
      });
    }

    const updates: {
      column: string;
      value: unknown;
    }[] = [];

    if (body.course_id !== undefined) {
      if (
        !Number.isSafeInteger(body.course_id) ||
        body.course_id <= 0
      ) {
        return res.status(400).json({
          message: "Invalid course ID"
        });
      }

      const course = await pool.query(
        `SELECT id
         FROM courses
         WHERE id = $1 AND user_id = $2`,
        [body.course_id, req.session.userId]
      );

      if (course.rows.length === 0) {
        return res.status(404).json({
          message: "Course not found"
        });
      }

      updates.push({
        column: "course_id",
        value: body.course_id
      });
    }

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim() ||
        body.title.trim().length > 255
      ) {
        return res.status(400).json({
          message: "Invalid task title"
        });
      }

      updates.push({
        column: "title",
        value: body.title.trim()
      });
    }

    if (body.description !== undefined) {
      if (!isValidOptionalString(body.description, Infinity)) {
        return res.status(400).json({
          message: "Invalid description"
        });
      }

      updates.push({
        column: "description",
        value: body.description
      });
    }

    if (body.due_date !== undefined) {
      if (
        body.due_date !== null &&
        !isValidDate(body.due_date)
      ) {
        return res.status(400).json({
          message: "Invalid due date"
        });
      }

      updates.push({
        column: "due_date",
        value: body.due_date
      });
    }

    if (body.priority !== undefined) {
      if (!isValidOptionalString(body.priority, 20)) {
        return res.status(400).json({
          message: "Invalid priority"
        });
      }

      updates.push({
        column: "priority",
        value: body.priority
      });
    }

    if (body.status !== undefined) {
      if (!isValidStatus(body.status)) {
        return res.status(400).json({
          message: "Invalid task status. Allowed values: pending, in_progress, completed"
        });
      }

      updates.push({
        column: "status",
        value: body.status
      });
    }

    if (updates.length === 0) {
      return res.status(400).json({
        message: "No valid fields provided"
      });
    }

    const values = updates.map(update => update.value);

    const assignments = updates.map(
      (update, index) =>
        `${update.column} = $${index + 1}`
    );

    values.push(id);
    values.push(req.session.userId);

    const result = await pool.query(
      `UPDATE tasks
       SET ${assignments.join(", ")}
       WHERE tasks.id = $${values.length - 1}
         AND EXISTS (
           SELECT 1
           FROM courses
           WHERE courses.id = tasks.course_id
             AND courses.user_id = $${values.length}
         )
       RETURNING
         tasks.id,
         tasks.course_id,
         tasks.title,
         tasks.description,
         TO_CHAR(tasks.due_date, 'YYYY-MM-DD') AS due_date,
         tasks.priority,
         tasks.status,
         tasks.created_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Update task error:", error);

    return res.status(500).json({
      message: "Failed to update task"
    });
  }
});

// DELETE: Poistetaan käyttäjän oma tehtävä.
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    const result = await pool.query(
      `DELETE FROM tasks
       USING courses
       WHERE tasks.course_id = courses.id
         AND tasks.id = $1
         AND courses.user_id = $2
       RETURNING tasks.id`,
      [id, req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully"
    });
  } catch (error) {
    console.error("Delete task error:", error);

    if (isForeignKeyViolation(error)) {
      return res.status(409).json({
        message: "Task cannot be deleted because it is linked to study sessions"
      });
    }

    return res.status(500).json({
      message: "Failed to delete task"
    });
  }
});

export default router;