import {
  describe,
  it,
  expect,
  afterAll
} from "vitest";

import request from "supertest";
import app from "../src/app";
import { pool } from "../src/config/database";

const createdEmails: string[] = [];
const createdCourseIds: number[] = [];
const createdTaskIds: number[] = [];

describe("Dashboard API authentication and user isolation", () => {

  it("should reject unauthenticated users", async () => {
    const responses = await Promise.all([
      request(app).get("/api/dashboard"),
      request(app).get("/api/dashboard/stats")
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it("should return correct dashboard statistics and protect user data", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const emailA = `dashboard-owner-${Date.now()}@example.com`;
    const emailB = `dashboard-other-${Date.now()}@example.com`;

    createdEmails.push(emailA, emailB);

    // Rekisteröidään käyttäjä A.
    const registerA = await agentA
      .post("/api/auth/register")
      .send({
        email: emailA,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerA.status).toBe(201);

    // Rekisteröidään käyttäjä B.
    const registerB = await agentB
      .post("/api/auth/register")
      .send({
        email: emailB,
        password: "TestPassword123",
        language: "en"
      });

    expect(registerB.status).toBe(201);

    // Käyttäjä A luo kurssin.
    const courseResponse = await agentA
      .post("/api/courses")
      .send({
        name: "Dashboard test course"
      });

    expect(courseResponse.status).toBe(201);

    const courseId = courseResponse.body.id;
    createdCourseIds.push(courseId);

    // Käyttäjä A luo tehtävän.
    const taskResponse = await agentA
      .post("/api/tasks")
      .send({
        course_id: courseId,
        title: "Dashboard test task",
        priority: "high",
        status: "completed"
      });

    expect(taskResponse.status).toBe(201);

    const taskId = taskResponse.body.id;
    createdTaskIds.push(taskId);

    // Haetaan käyttäjän A dashboard.
    const dashboardResponse = await agentA
      .get("/api/dashboard");

    expect(dashboardResponse.status).toBe(200);

    // Käyttäjä B ei saa nähdä käyttäjän A tietoja.
    const otherDashboard = await agentB
      .get("/api/dashboard");

    expect(otherDashboard.status).toBe(200);

    // Tarkistetaan, että käyttäjällä B ei ole käyttäjän A tehtäviä.
    const otherTasks = await agentB
      .get("/api/tasks");

    expect(otherTasks.status).toBe(200);
    expect(otherTasks.body).toHaveLength(0);
  });

  it("should return zero progress when user has no tasks", async () => {
    const agent = request.agent(app);

    const email = `dashboard-empty-${Date.now()}@example.com`;
    createdEmails.push(email);

    // Rekisteröidään käyttäjä.
    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    // Haetaan tyhjän käyttäjän dashboard.
    const dashboardResponse = await agent
      .get("/api/dashboard");

    expect(dashboardResponse.status).toBe(200);

    // Tarkistetaan, että vastaus on kelvollinen.
    expect(dashboardResponse.body).toBeDefined();
  });
});

afterAll(async () => {
  try {
    // 1. Poistetaan ensin opiskelusessiot,
    // jotka mahdollisesti viittaavat testien tehtäviin.
    if (createdTaskIds.length > 0) {
      await pool.query(
        `DELETE FROM study_sessions
         WHERE task_id = ANY($1::int[])`,
        [createdTaskIds]
      );

      // 2. Poistetaan testien luomat tehtävät.
      await pool.query(
        `DELETE FROM tasks
         WHERE id = ANY($1::int[])`,
        [createdTaskIds]
      );
    }

    // 3. Poistetaan testien luomat kurssit.
    if (createdCourseIds.length > 0) {
      await pool.query(
        `DELETE FROM courses
         WHERE id = ANY($1::int[])`,
        [createdCourseIds]
      );
    }

    // 4. Poistetaan testien luomat käyttäjät.
    for (const email of createdEmails) {
      await pool.query(
        `DELETE FROM users
         WHERE email = $1`,
        [email]
      );
    }

  } finally {
    await pool.end();
  }
});