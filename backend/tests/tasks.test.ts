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

describe("Tasks API authentication and user isolation", () => {
  it("should reject unauthenticated users on all routes", async () => {
    const responses = await Promise.all([
      request(app).get("/api/tasks"),
      request(app).get("/api/tasks/1"),
      request(app).post("/api/tasks").send({
        course_id: 1,
        title: "Test task"
      }),
      request(app).put("/api/tasks/1").send({
        title: "Updated task"
      }),
      request(app).delete("/api/tasks/1")
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it("should support task CRUD and protect users' data", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const emailA = `tasks-owner-${Date.now()}@example.com`;
    const emailB = `tasks-other-${Date.now()}@example.com`;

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

    const courseA = await agentA
      .post("/api/courses")
      .send({
        name: "Task test course A"
      });

    expect(courseA.status).toBe(201);
    createdCourseIds.push(courseA.body.id);

    const courseB = await agentB
      .post("/api/courses")
      .send({
        name: "Task test course B"
      });

    expect(courseB.status).toBe(201);
    createdCourseIds.push(courseB.body.id);

    const createResponse = await agentA
      .post("/api/tasks")
      .send({
        course_id: courseA.body.id,
        title: "Complete mathematics homework",
        description: "Chapter 3 exercises",
        due_date: "2026-12-01",
        priority: "high",
        status: "pending"
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.title).toBe(
      "Complete mathematics homework"
    );
    expect(createResponse.body.course_id).toBe(courseA.body.id);

    const taskId = createResponse.body.id;
    createdTaskIds.push(taskId);

    const listResponse = await agentA
      .get("/api/tasks");

    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toHaveLength(1);
    expect(listResponse.body[0].id).toBe(taskId);

    const getResponse = await agentA
      .get(`/api/tasks/${taskId}`);

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.title).toBe(
      "Complete mathematics homework"
    );

    const updateResponse = await agentA
      .put(`/api/tasks/${taskId}`)
      .send({
        title: "Updated mathematics homework",
        status: "completed"
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.title).toBe(
      "Updated mathematics homework"
    );
    expect(updateResponse.body.status).toBe("completed");

    const foreignCourseTask = await agentB
      .post("/api/tasks")
      .send({
        course_id: courseA.body.id,
        title: "Unauthorized task"
      });

    expect(foreignCourseTask.status).toBe(404);

    const otherListResponse = await agentB
      .get("/api/tasks");

    expect(otherListResponse.status).toBe(200);
    expect(otherListResponse.body).toHaveLength(0);

    const otherGetResponse = await agentB
      .get(`/api/tasks/${taskId}`);

    expect(otherGetResponse.status).toBe(404);

    const otherUpdateResponse = await agentB
      .put(`/api/tasks/${taskId}`)
      .send({
        title: "Unauthorized modification"
      });

    expect(otherUpdateResponse.status).toBe(404);

    const otherDeleteResponse = await agentB
      .delete(`/api/tasks/${taskId}`);

    expect(otherDeleteResponse.status).toBe(404);

    const ownerGetResponse = await agentA
      .get(`/api/tasks/${taskId}`);

    expect(ownerGetResponse.status).toBe(200);
    expect(ownerGetResponse.body.title).toBe(
      "Updated mathematics homework"
    );

    const deleteResponse = await agentA
      .delete(`/api/tasks/${taskId}`);

    expect(deleteResponse.status).toBe(200);

    const deletedGetResponse = await agentA
      .get(`/api/tasks/${taskId}`);

    expect(deletedGetResponse.status).toBe(404);
  });

  it("should reject invalid task input and IDs", async () => {
    const agent = request.agent(app);

    const email = `tasks-validation-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const courseResponse = await agent
      .post("/api/courses")
      .send({
        name: "Validation course"
      });

    expect(courseResponse.status).toBe(201);
    createdCourseIds.push(courseResponse.body.id);

    const emptyTitle = await agent
      .post("/api/tasks")
      .send({
        course_id: courseResponse.body.id,
        title: "   "
      });

    expect(emptyTitle.status).toBe(400);

    const invalidCourse = await agent
      .post("/api/tasks")
      .send({
        course_id: -1,
        title: "Invalid course task"
      });

    expect(invalidCourse.status).toBe(400);

    const invalidDate = await agent
      .post("/api/tasks")
      .send({
        course_id: courseResponse.body.id,
        title: "Invalid date task",
        due_date: "2026-02-30"
      });

    expect(invalidDate.status).toBe(400);

    const invalidGet = await agent
      .get("/api/tasks/abc");

    expect(invalidGet.status).toBe(400);

    const invalidUpdate = await agent
      .put("/api/tasks/abc")
      .send({
        title: "Updated task"
      });

    expect(invalidUpdate.status).toBe(400);

    const invalidDelete = await agent
      .delete("/api/tasks/abc");

    expect(invalidDelete.status).toBe(400);
  });

  it("should accept all valid task statuses", async () => {
    const agent = request.agent(app);

    const email = `tasks-valid-status-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const courseResponse = await agent
      .post("/api/courses")
      .send({
        name: "Valid status course"
      });

    expect(courseResponse.status).toBe(201);
    createdCourseIds.push(courseResponse.body.id);

    const validStatuses = [
      "pending",
      "in_progress",
      "completed"
    ];

    for (const status of validStatuses) {
      const response = await agent
        .post("/api/tasks")
        .send({
          course_id: courseResponse.body.id,
          title: `Task with status ${status}`,
          status
        });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe(status);

      createdTaskIds.push(response.body.id);
    }
  });

  it("should reject invalid task statuses when creating tasks", async () => {
    const agent = request.agent(app);

    const email = `tasks-invalid-status-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const courseResponse = await agent
      .post("/api/courses")
      .send({
        name: "Invalid status course"
      });

    expect(courseResponse.status).toBe(201);
    createdCourseIds.push(courseResponse.body.id);

    const invalidStatuses = [
      "waiting",
      "done",
      "invalid",
      "123",
      "",
      "PENDING"
    ];

    for (const status of invalidStatuses) {
      const response = await agent
        .post("/api/tasks")
        .send({
          course_id: courseResponse.body.id,
          title: `Invalid task status ${status}`,
          status
        });

      expect(response.status).toBe(400);
    }
  });

  it("should reject invalid task statuses when updating tasks", async () => {
    const agent = request.agent(app);

    const email = `tasks-update-status-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const courseResponse = await agent
      .post("/api/courses")
      .send({
        name: "Update status course"
      });

    expect(courseResponse.status).toBe(201);
    createdCourseIds.push(courseResponse.body.id);

    const taskResponse = await agent
      .post("/api/tasks")
      .send({
        course_id: courseResponse.body.id,
        title: "Task for status update test",
        status: "pending"
      });

    expect(taskResponse.status).toBe(201);

    const taskId = taskResponse.body.id;
    createdTaskIds.push(taskId);

    const invalidStatuses = [
      "waiting",
      "done",
      "invalid",
      "123",
      "",
      "PENDING"
    ];

    for (const status of invalidStatuses) {
      const response = await agent
        .put(`/api/tasks/${taskId}`)
        .send({
          status
        });

      expect(response.status).toBe(400);
    }

    const finalResponse = await agent
      .get(`/api/tasks/${taskId}`);

    expect(finalResponse.status).toBe(200);
    expect(finalResponse.body.status).toBe("pending");
  });
});

afterAll(async () => {
  try {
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