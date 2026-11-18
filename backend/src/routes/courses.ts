import { Router } from "express";
import { pool } from "../config/database";

const router = Router();

// Tarkistetaan, onko kyseessä tietokannan vierasavainvirhe.
const isForeignKeyViolation = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23503"
  );
};

// Tarkistetaan kirjautuminen kaikissa reiteissä.
router.use((req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "Not authenticated"
    });
  }

  next();
});

// GET: Haetaan kirjautuneen käyttäjän opintojaksot.
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM courses
       WHERE user_id = $1
       ORDER BY id ASC`,
      [req.session.userId]
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Fetch courses error:", error);

    return res.status(500).json({
      message: "Failed to fetch courses"
    });
  }
});

// POST: Lisätään uusi opintojakso.
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        message: "Course name is required"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "Description must be a string"
      });
    }

    const result = await pool.query(
      `INSERT INTO courses (user_id, name, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        req.session.userId,
        name.trim(),
        description?.trim() || null
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Create course error:", error);

    return res.status(500).json({
      message: "Failed to create course"
    });
  }
});

// PUT: Muokataan kirjautuneen käyttäjän omaa opintojaksoa.
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body ?? {};

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        message: "Invalid course ID"
      });
    }

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        message: "Course name is required"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        message: "Description must be a string"
      });
    }

    const result = await pool.query(
      `UPDATE courses
       SET name = $1, description = $2
       WHERE id = $3 AND user_id = $4
       RETURNING *`,
      [
        name.trim(),
        description?.trim() || null,
        id,
        req.session.userId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Update course error:", error);

    return res.status(500).json({
      message: "Failed to update course"
    });
  }
});

// DELETE: Poistetaan kirjautuneen käyttäjän oma opintojakso.
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        message: "Invalid course ID"
      });
    }

    const result = await pool.query(
      `DELETE FROM courses
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    return res.status(200).json({
      message: "Course deleted successfully"
    });

  } catch (error) {
    console.error("Delete course error:", error);

    if (isForeignKeyViolation(error)) {
      return res.status(409).json({
        message: "Course cannot be deleted because it contains tasks"
      });
    }

    return res.status(500).json({
      message: "Failed to delete course"
    });
  }
});

export default router;