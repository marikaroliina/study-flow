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
const createdSessionIds: number[] = [];

describe("Study Sessions API authentication and user isolation", () => {
  it("should reject unauthenticated users", async () => {
    const responses = await Promise.all([
      request(app).post("/api/study-sessions/start"),
      request(app).get("/api/study-sessions/active"),
      request(app).get("/api/study-sessions/history"),
      request(app).get("/api/study-sessions/weekly"),
      request(app).post("/api/study-sessions/1/stop")
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it("should support study session CRUD and protect user data", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const emailA = `study-owner-${Date.now()}@example.com`;
    const emailB = `study-other-${Date.now()}@example.com`;

    createdEmails.push(emailA, emailB);

    const registerA = await agentA
      .post("/api/auth/register")
      .send({
        email: emailA,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerA.status).toBe(201);

    const registerB = await agentB
      .post("/api/auth/register")
      .send({
        email: emailB,
        password: "TestPassword123",
        language: "en"
      });

    expect(registerB.status).toBe(201);

    const courseResponse = await agentA
      .post("/api/courses")
      .send({
        name: "Study session course"
      });

    expect(courseResponse.status).toBe(201);

    const courseId = courseResponse.body.id;
    createdCourseIds.push(courseId);

    const taskResponse = await agentA
      .post("/api/tasks")
      .send({
        course_id: courseId,
        title: "Study mathematics"
      });

    expect(taskResponse.status).toBe(201);

    const taskId = taskResponse.body.id;
    createdTaskIds.push(taskId);

    const startResponse = await agentA
      .post("/api/study-sessions/start")
      .send({
        task_id: taskId
      });

    expect(startResponse.status).toBe(201);
    expect(startResponse.body.user_id).toBe(
      registerA.body.user.id
    );
    expect(startResponse.body.task_id).toBe(taskId);
    expect(startResponse.body.ended_at).toBeNull();

    const sessionId = startResponse.body.id;
    createdSessionIds.push(sessionId);

    const secondStart = await agentA
      .post("/api/study-sessions/start");

    expect(secondStart.status).toBe(409);

    const activeResponse = await agentA
      .get("/api/study-sessions/active");

    expect(activeResponse.status).toBe(200);
    expect(activeResponse.body.id).toBe(sessionId);

    const otherActive = await agentB
      .get("/api/study-sessions/active");

    expect(otherActive.status).toBe(200);
    expect(otherActive.body).toBeNull();

    const foreignTask = await agentB
      .post("/api/study-sessions/start")
      .send({
        task_id: taskId
      });

    expect(foreignTask.status).toBe(404);

    const foreignStop = await agentB
      .post(`/api/study-sessions/${sessionId}/stop`);

    expect(foreignStop.status).toBe(404);

    const stopResponse = await agentA
      .post(`/api/study-sessions/${sessionId}/stop`);

    expect(stopResponse.status).toBe(200);
    expect(stopResponse.body.ended_at).not.toBeNull();
    expect(stopResponse.body.duration_minutes).toBeGreaterThanOrEqual(0);

    const secondStop = await agentA
      .post(`/api/study-sessions/${sessionId}/stop`);

    expect(secondStop.status).toBe(404);

    const historyResponse = await agentA
      .get("/api/study-sessions/history");

    expect(historyResponse.status).toBe(200);
    expect(historyResponse.body).toHaveLength(1);
    expect(historyResponse.body[0].id).toBe(sessionId);

    const otherHistory = await agentB
      .get("/api/study-sessions/history");

    expect(otherHistory.status).toBe(200);
    expect(otherHistory.body).toHaveLength(0);

    const weeklyResponse = await agentA
      .get("/api/study-sessions/weekly");

    expect(weeklyResponse.status).toBe(200);
    expect(weeklyResponse.body).toHaveProperty("totalMinutes");
    expect(weeklyResponse.body).toHaveProperty("totalHours");
    expect(weeklyResponse.body.dailyStats).toHaveLength(7);

    expect(
      weeklyResponse.body.totalMinutes
    ).toBeGreaterThanOrEqual(0);

    expect(
      weeklyResponse.body.totalHours
    ).toBe(
      Number(
        (weeklyResponse.body.totalMinutes / 60).toFixed(2)
      )
    );

    expect(
      weeklyResponse.body.dailyStats.map(
        (day: { day: string }) => day.day
      )
    ).toEqual([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday"
    ]);

    for (const day of weeklyResponse.body.dailyStats) {
      expect(typeof day.minutes).toBe("number");
      expect(day.minutes).toBeGreaterThanOrEqual(0);
    }

    const otherWeekly = await agentB
      .get("/api/study-sessions/weekly");

    expect(otherWeekly.status).toBe(200);
    expect(otherWeekly.body.totalMinutes).toBe(0);
    expect(otherWeekly.body.totalHours).toBe(0);

    expect(otherWeekly.body.dailyStats).toHaveLength(7);

    expect(
      otherWeekly.body.dailyStats.every(
        (day: { minutes: number }) => day.minutes === 0
      )
    ).toBe(true);
  });

  it("should reject invalid session IDs and task IDs", async () => {
    const agent = request.agent(app);

    const email = `study-validation-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const invalidTask = await agent
      .post("/api/study-sessions/start")
      .send({
        task_id: -1
      });

    expect(invalidTask.status).toBe(400);

    const invalidStop = await agent
      .post("/api/study-sessions/abc/stop");

    expect(invalidStop.status).toBe(400);
  });

  it("should prevent concurrent active sessions for the same user", async () => {
    const agent = request.agent(app);

    const email = `study-concurrent-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    // Lähetetään kaksi aloituspyyntöä samanaikaisesti.
    const responses = await Promise.all([
      agent.post("/api/study-sessions/start"),
      agent.post("/api/study-sessions/start")
    ]);

    const statuses = responses
      .map(response => response.status)
      .sort();

    // Vain yksi pyyntö saa onnistua.
    expect(statuses).toEqual([201, 409]);

    const successfulResponse = responses.find(
      response => response.status === 201
    );

    expect(successfulResponse).toBeDefined();

    createdSessionIds.push(successfulResponse!.body.id);

    // Varmistetaan, että käyttäjällä on yksi aktiivinen sessio.
    const activeResponse = await agent
      .get("/api/study-sessions/active");

    expect(activeResponse.status).toBe(200);
    expect(activeResponse.body.id).toBe(
      successfulResponse!.body.id
    );
    expect(activeResponse.body.ended_at).toBeNull();
  });
});

afterAll(async () => {
  try {
    if (createdSessionIds.length > 0) {
      await pool.query(
        "DELETE FROM study_sessions WHERE id = ANY($1::int[])",
        [createdSessionIds]
      );
    }

    if (createdTaskIds.length > 0) {
      await pool.query(
        "DELETE FROM tasks WHERE id = ANY($1::int[])",
        [createdTaskIds]
      );
    }

    if (createdCourseIds.length > 0) {
      await pool.query(
        "DELETE FROM courses WHERE id = ANY($1::int[])",
        [createdCourseIds]
      );
    }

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