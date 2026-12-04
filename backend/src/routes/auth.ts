import { Router } from "express";
import argon2 from "argon2";
import { pool } from "../config/database";

const router = Router();

// REKISTERÖITYMINEN
router.post("/register", async (req, res) => {
  const { email, password, language } = req.body ?? {};

  if (typeof email !== "string") {
    return res.status(400).json({
      message: "Valid email address is required"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({
      message: "Valid email address is required"
    });
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    return res.status(400).json({
      message: "Password must contain 8–128 characters"
    });
  }

  if (
    language !== undefined &&
    (typeof language !== "string" || !["fi", "en"].includes(language))
  ) {
    return res.status(400).json({
      message: "Language must be fi or en"
    });
  }

  try {
    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id
    });

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, language)
       VALUES ($1, $2, $3)
       RETURNING id, email, language`,
      [normalizedEmail, passwordHash, language ?? "fi"]
    );

    const user = result.rows[0];

    // Luodaan uusi istunto rekisteröitymisen yhteydessä.
    req.session.regenerate((error) => {
      if (error) {
        console.error("Session regeneration failed:", error);

        return res.status(500).json({
          message: "Could not create session"
        });
      }

      req.session.userId = user.id;

      req.session.save((saveError) => {
        if (saveError) {
          console.error("Session save failed:", saveError);

          return res.status(500).json({
            message: "Could not create session"
          });
        }

        return res.status(201).json({
          message: "Registration successful",
          user: {
            id: user.id,
            email: user.email,
            language: user.language
          }
        });
      });
    });

  } catch (error) {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed"
    });
  }
});

// KIRJAUTUMINEN
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string") {
    return res.status(400).json({
      message: "Valid email address is required"
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({
      message: "Valid email address is required"
    });
  }

  if (
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 128
  ) {
    return res.status(400).json({
      message: "Invalid password"
    });
  }

  try {
    const result = await pool.query(
      `SELECT id, email, password_hash, language
       FROM users
       WHERE email = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const user = result.rows[0];

    const passwordMatches = await argon2.verify(
      user.password_hash,
      password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Uusitaan istunto onnistuneen kirjautumisen jälkeen.
    req.session.regenerate((error) => {
      if (error) {
        console.error("Session regeneration failed:", error);

        return res.status(500).json({
          message: "Could not create session"
        });
      }

      req.session.userId = user.id;

      req.session.save((saveError) => {
        if (saveError) {
          console.error("Session save failed:", saveError);

          return res.status(500).json({
            message: "Could not create session"
          });
        }

        return res.status(200).json({
          message: "Login successful",
          user: {
            id: user.id,
            email: user.email,
            language: user.language
          }
        });
      });
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed"
    });
  }
});

// KIRJAUTUNEEN KÄYTTÄJÄN TARKISTUS
router.get("/me", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      message: "Not authenticated"
    });
  }

  try {
    const result = await pool.query(
      `SELECT id, email, language
       FROM users
       WHERE id = $1`,
      [req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Not authenticated"
      });
    }

    const user = result.rows[0];

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        language: user.language
      }
    });

  } catch (error) {
    console.error("Authentication check error:", error);

    return res.status(500).json({
      message: "Could not verify authentication"
    });
  }
});

// ULOSKIRJAUTUMINEN
router.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout error:", error);

      return res.status(500).json({
        message: "Could not log out"
      });
    }

    res.clearCookie("connect.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });

    return res.status(200).json({
      message: "Logout successful"
    });
  });
});

export default router;