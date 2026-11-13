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

describe("Courses API authentication and user isolation", () => {
  it("should reject unauthenticated users", async () => {
    const responses = await Promise.all([
      request(app).get("/api/courses"),
      request(app).post("/api/courses").send({
        name: "Test course"
      }),
      request(app).put("/api/courses/1").send({
        name: "Updated course"
      }),
      request(app).delete("/api/courses/1")
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it("should allow users to create and retrieve their own courses", async () => {
    const agent = request.agent(app);

    const email = `courses-${Date.now()}@example.com`;
    createdEmails.push(email);

    const registerResponse = await agent
      .post("/api/auth/register")
      .send({
        email,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerResponse.status).toBe(201);

    const createResponse = await agent
      .post("/api/courses")
      .send({
        name: "Mathematics",
        description: "Test description"
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body.name).toBe("Mathematics");
    expect(createResponse.body.user_id).toBe(
      registerResponse.body.user.id
    );

    createdCourseIds.push(createResponse.body.id);

    const getResponse = await agent
      .get("/api/courses");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body).toHaveLength(1);
    expect(getResponse.body[0].name).toBe("Mathematics");
  });

  it("should prevent users from accessing another user's courses", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const emailA = `owner-${Date.now()}@example.com`;
    const emailB = `other-${Date.now()}@example.com`;

    createdEmails.push(emailA, emailB);

    // Luodaan ensimmäinen käyttäjä.
    const registerA = await agentA
      .post("/api/auth/register")
      .send({
        email: emailA,
        password: "TestPassword123",
        language: "fi"
      });

    expect(registerA.status).toBe(201);

    // Luodaan toinen käyttäjä.
    const registerB = await agentB
      .post("/api/auth/register")
      .send({
        email: emailB,
        password: "TestPassword123",
        language: "en"
      });

    expect(registerB.status).toBe(201);

    // Ensimmäinen käyttäjä luo opintojakson.
    const createResponse = await agentA
      .post("/api/courses")
      .send({
        name: "Private course",
        description: "Belongs to user A"
      });

    expect(createResponse.status).toBe(201);

    const courseId = createResponse.body.id;
    createdCourseIds.push(courseId);

    // Toinen käyttäjä ei näe ensimmäisen käyttäjän opintojaksoa.
    const getResponse = await agentB
      .get("/api/courses");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body).toHaveLength(0);

    // Toinen käyttäjä ei voi muokata ensimmäisen kurssia.
    const updateResponse = await agentB
      .put(`/api/courses/${courseId}`)
      .send({
        name: "Hacked course"
      });

    expect(updateResponse.status).toBe(404);

    // Toinen käyttäjä ei voi poistaa ensimmäisen kurssia.
    const deleteResponse = await agentB
      .delete(`/api/courses/${courseId}`);

    expect(deleteResponse.status).toBe(404);

    // Varmistetaan, että alkuperäinen kurssi on ennallaan.
    const ownerGetResponse = await agentA
      .get("/api/courses");

    expect(ownerGetResponse.status).toBe(200);
    expect(ownerGetResponse.body).toHaveLength(1);
    expect(ownerGetResponse.body[0].name).toBe("Private course");
  });
});

afterAll(async () => {
  try {
    // Poistetaan vain tämän testiajon luomat opintojaksot.
    if (createdCourseIds.length > 0) {
      await pool.query(
        "DELETE FROM courses WHERE id = ANY($1::int[])",
        [createdCourseIds]
      );
    }

    // Poistetaan vain tämän testiajon luomat käyttäjät.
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