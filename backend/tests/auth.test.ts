import {
  describe,
  it,
  expect,
  afterAll
} from "vitest";

import request from "supertest";
import app from "../src/app";
import { pool } from "../src/config/database";
import argon2 from "argon2";

// Tallennetaan vain tämän testiajon luomat sähköpostiosoitteet.
const createdEmails: string[] = [];

describe("POST /api/auth/register", () => {
  it("should reject an invalid email address", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: "not-an-email",
        password: "TestPassword123",
        language: "fi"
      });

    expect(response.status).toBe(400);
  });

  it("should reject a missing password", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: "newuser@example.com",
        language: "fi"
      });

    expect(response.status).toBe(400);
  });

  it("should reject a missing email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        password: "TestPassword123",
        language: "fi"
      });

    expect(response.status).toBe(400);
  });

  it("should reject an empty request body", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({});

    expect(response.status).toBe(400);
  });

  it("should register a new user successfully", async () => {
    const agent = request.agent(app);

    const email = `register-${Date.now()}@example.com`;
    const password = "TestPassword123";

    createdEmails.push(email);

    const response = await agent
      .post("/api/auth/register")
      .send({
        email,
        password,
        language: "fi"
      });

    expect(response.status).toBe(201);

    const setCookie = response.headers["set-cookie"];

    expect(setCookie).toBeDefined();

    const cookieText = Array.isArray(setCookie)
      ? setCookie.join(";")
      : String(setCookie);

    expect(cookieText).toMatch(/httponly/i);

    const result = await pool.query(
      `SELECT id, email, password_hash, language
       FROM users
       WHERE email = $1`,
      [email]
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].email).toBe(email);
    expect(result.rows[0].language).toBe("fi");

    expect(response.body.password_hash).toBeUndefined();
    expect(response.body.password).toBeUndefined();

    expect(result.rows[0].password_hash).not.toBe(password);

    expect(
      result.rows[0].password_hash.startsWith("$argon2id$")
    ).toBe(true);

    expect(
      await argon2.verify(result.rows[0].password_hash, password)
    ).toBe(true);
  });

  it("should reject duplicate email addresses", async () => {
    const email = `duplicate-${Date.now()}@example.com`;
    const password = "TestPassword123";

    createdEmails.push(email);

    const firstResponse = await request(app)
      .post("/api/auth/register")
      .send({
        email,
        password,
        language: "fi"
      });

    expect(firstResponse.status).toBe(201);

    const secondResponse = await request(app)
      .post("/api/auth/register")
      .send({
        email,
        password,
        language: "fi"
      });

    expect(secondResponse.status).toBe(409);

    const result = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    expect(result.rows).toHaveLength(1);
  });
});

describe("POST /api/auth/login", () => {
  it("should reject an invalid email address", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "not-an-email",
        password: "TestPassword123"
      });

    expect(response.status).toBe(400);
  });

  it("should reject missing credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({});

    expect(response.status).toBe(400);
  });

  it("should reject an unknown email address", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: `unknown-${Date.now()}@example.com`,
        password: "TestPassword123"
      });

    expect(response.status).toBe(401);
  });

  it("should reject an incorrect password", async () => {
    const email = `wrong-password-${Date.now()}@example.com`;

    createdEmails.push(email);

    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email,
        password: "WrongPassword123"
      });

    expect(response.status).toBe(401);
  });

  it("should log in successfully with correct credentials", async () => {
    const email = `login-${Date.now()}@example.com`;
    const password = "TestPassword123";

    createdEmails.push(email);

    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({
        email,
        password,
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const agent = request.agent(app);

    const loginResponse = await agent
      .post("/api/auth/login")
      .send({
        email,
        password
      });

    expect(loginResponse.status).toBe(200);

    expect(loginResponse.body.user).toEqual({
      id: registerResponse.body.user.id,
      email,
      language: "fi"
    });

    const cookie = loginResponse.headers["set-cookie"];

    expect(cookie).toBeDefined();

    const cookieText = Array.isArray(cookie)
      ? cookie.join(";")
      : String(cookie);

    expect(cookieText).toMatch(/httponly/i);

    const meResponse = await agent
      .get("/api/auth/me");

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.email).toBe(email);

    expect(loginResponse.body.user.password).toBeUndefined();
    expect(loginResponse.body.user.password_hash).toBeUndefined();
  });
});

describe("GET /api/auth/me", () => {
  it("should reject unauthenticated users", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Not authenticated");
  });

  it("should return the authenticated user's information", async () => {
    const agent = request.agent(app);

    const email = `me-${Date.now()}@example.com`;
    const password = "TestPassword123";

    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password,
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const response = await agent
      .get("/api/auth/me");

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: registerResponse.body.user.id,
      email,
      language: "fi"
    });
  });

  it("should not return password information", async () => {
    const agent = request.agent(app);

    const email = `secure-${Date.now()}@example.com`;

    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const response = await agent
      .get("/api/auth/me");

    expect(response.status).toBe(200);
    expect(response.body.user.password).toBeUndefined();
    expect(response.body.user.password_hash).toBeUndefined();
  });

  it("should return user information only for the active session", async () => {
    const agent = request.agent(app);

    const email = `session-${Date.now()}@example.com`;

    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "en"
      });

    expect(registerResponse.status).toBe(201);

    const response = await agent
      .get("/api/auth/me");

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(email);
    expect(response.body.user.language).toBe("en");
  });
});

describe("POST /api/auth/logout", () => {
  it("should log out the authenticated user", async () => {
    const agent = request.agent(app);

    const email = `logout-${Date.now()}@example.com`;

    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const logoutResponse = await agent
      .post("/api/auth/logout");

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.message).toBe("Logout successful");

    const cookieHeader = logoutResponse.headers["set-cookie"];

    expect(cookieHeader).toBeDefined();

    const cookieText = Array.isArray(cookieHeader)
      ? cookieHeader.join(";")
      : String(cookieHeader);

    expect(cookieText).toMatch(/connect\.sid/i);
    expect(cookieText).toMatch(/expires=/i);
  });

  it("should reject the user after logout", async () => {
    const agent = request.agent(app);

    const email = `logout-check-${Date.now()}@example.com`;

    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const beforeLogout = await agent
      .get("/api/auth/me");

    expect(beforeLogout.status).toBe(200);

    const logoutResponse = await agent
      .post("/api/auth/logout");

    expect(logoutResponse.status).toBe(200);

    const afterLogout = await agent
      .get("/api/auth/me");

    expect(afterLogout.status).toBe(401);
  });
});

afterAll(async () => {
  try {
    for (const email of createdEmails) {
      await pool.query(
        "DELETE FROM users WHERE email = $1",
        [email]
      );
    }
  } finally {
    await pool.end();
  }
});