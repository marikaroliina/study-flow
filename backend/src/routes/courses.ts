import { Router } from "express";
import { pool } from "../config/database";

const router = Router();

// GET: Hae käyttäjän opintojaksot
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM courses WHERE user_id = $1 ORDER BY id ASC",
      [1]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
});

// POST: Lisää uusi opintojakso
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Course name is required" });
    }

    const result = await pool.query(
      `INSERT INTO courses (user_id, name, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [1, name.trim(), description ?? null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create course" });
  }
});

// PUT: Muokkaa opintojaksoa
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Course name is required" });
    }

    const result = await pool.query(
      `UPDATE courses
       SET name = $1, description = $2
       WHERE id = $3 AND user_id = $4
       RETURNING *`,
      [name.trim(), description ?? null, id, 1]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update course" });
  }
});

// DELETE: Poista opintojakso
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM courses
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, 1]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete course" });
  }
});

export default router;