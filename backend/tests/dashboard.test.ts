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

describe("Dashboard API authentication and statistics", () => {
  it("should reject unauthenticated users", async () => {
    const responses = await Promise.all([
      request(app).get("/api/dashboard"),
      request(app).get("/api/dashboard/stats")
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it("should return correct dashboard statistics", async () => {
    const agent = request.agent(app);

    const email = `dashboard-stats-${Date.now()}@example.com`;
    createdEmails.push(email);

    const register = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(register.status).toBe(201);

    const course1 = await agent
      .post("/api/courses")
      .send({ name: "Mathematics" });

    const course2 = await agent
      .post("/api/courses")
      .send({ name: "Programming" });

    expect(course1.status).toBe(201);
    expect(course2.status).toBe(201);

    createdCourseIds.push(course1.body.id, course2.body.id);

    // Luodaan dynaamiset tulevat määräajat.
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(today.getDate() + 2);

    const tasks = [
      {
        title: "Completed task",
        status: "completed",
        due_date: "2026-12-01"
      },
      {
        title: "Pending task",
        status: "pending",
        due_date: tomorrow.toISOString().split("T")[0]
      },
      {
        title: "In progress task",
        status: "in_progress",
        due_date: dayAfterTomorrow.toISOString().split("T")[0]
      }
    ];

    for (const task of tasks) {
      const response = await agent
        .post("/api/tasks")
        .send({
          course_id: course1.body.id,
          ...task
        });

      expect(response.status).toBe(201);
      createdTaskIds.push(response.body.id);
    }

    const dashboard = await agent.get("/api/dashboard");

    expect(dashboard.status).toBe(200);

    expect(dashboard.body).toMatchObject({
      totalCourses: 2,
      totalTasks: 3,
      completedTasks: 1,
      pendingTasks: 2,
      progress: 33
    });

    expect(dashboard.body.upcomingDeadlines).toHaveLength(2);

    expect(
      dashboard.body.upcomingDeadlines.map(
        (task: { title: string }) => task.title
      )
    ).toContain("Pending task");

    expect(
      dashboard.body.upcomingDeadlines.map(
        (task: { title: string }) => task.title
      )
    ).toContain("In progress task");
  });

  it("should isolate dashboard data between users", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const emailA = `dashboard-a-${Date.now()}@example.com`;
    const emailB = `dashboard-b-${Date.now()}@example.com`;

    createdEmails.push(emailA, emailB);

    for (const [agent, email] of [
      [agentA, emailA],
      [agentB, emailB]
    ] as const) {
      const response = await agent
        .post("/api/auth/register")
        .send({
          email,
          password: "TestPassword123",
          language: "fi"
        });

      expect(response.status).toBe(201);
    }

    const course = await agentA
      .post("/api/courses")
      .send({ name: "Private course" });

    expect(course.status).toBe(201);
    createdCourseIds.push(course.body.id);

    const task = await agentA
      .post("/api/tasks")
      .send({
        course_id: course.body.id,
        title: "Private task",
        status: "completed"
      });

    expect(task.status).toBe(201);
    createdTaskIds.push(task.body.id);

    const dashboardA = await agentA.get("/api/dashboard");
    const dashboardB = await agentB.get("/api/dashboard");

    expect(dashboardA.status).toBe(200);
    expect(dashboardB.status).toBe(200);

    expect(dashboardA.body.totalCourses).toBe(1);
    expect(dashboardA.body.totalTasks).toBe(1);

    expect(dashboardB.body.totalCourses).toBe(0);
    expect(dashboardB.body.totalTasks).toBe(0);
    expect(dashboardB.body.completedTasks).toBe(0);
    expect(dashboardB.body.progress).toBe(0);
    expect(dashboardB.body.upcomingDeadlines).toHaveLength(0);
  });

  it("should return zero progress when user has no tasks", async () => {
    const agent = request.agent(app);

    const email = `dashboard-empty-${Date.now()}@example.com`;
    createdEmails.push(email);

    const register = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(register.status).toBe(201);

    const dashboard = await agent.get("/api/dashboard");

    expect(dashboard.status).toBe(200);

    expect(dashboard.body).toMatchObject({
      totalCourses: 0,
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      progress: 0,
      upcomingDeadlines: []
    });
  });
});

afterAll(async () => {
  try {
    if (createdTaskIds.length > 0) {
      await pool.query(
        `DELETE FROM study_sessions
         WHERE task_id = ANY($1::int[])`,
        [createdTaskIds]
      );

      await pool.query(
        `DELETE FROM tasks
         WHERE id = ANY($1::int[])`,
        [createdTaskIds]
      );
    }

    if (createdCourseIds.length > 0) {
      await pool.query(
        `DELETE FROM courses
         WHERE id = ANY($1::int[])`,
        [createdCourseIds]
      );
    }

    for (const email of createdEmails) {
      await pool.query(
        `DELETE FROM users WHERE email = $1`,
        [email]
      );
    }
  } finally {
    await pool.end();
  }
});