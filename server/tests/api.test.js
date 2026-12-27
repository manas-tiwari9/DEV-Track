import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { createApp } from "../app.js";

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/devtrack_test";

let server;
let baseUrl;
let authToken;
let createdId;

describe("DevTrack Auth & Applications API", () => {
  before(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();

    const app = createApp();
    server = app.listen(0);
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    server?.close();
  });

  it("GET /api/health returns 200 OK", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
  });

  it("GET /api/applications rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/applications`);
    assert.equal(res.status, 401);
  });

  it("POST /api/auth/register validates user fields and creates account", async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "A",
        email: "not-an-email",
        password: "123",
      }),
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Priya Sharma",
        email: "priya@example.com",
        password: "password123",
        targetRole: "Full Stack Developer",
      }),
    });
    const okBody = await okRes.json();
    assert.equal(okRes.status, 201);
    assert.ok(okBody.token);
    assert.equal(okBody.user.email, "priya@example.com");
    authToken = okBody.token;
  });

  it("POST /api/auth/register rejects duplicate email with 409", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Priya Duplicate",
        email: "priya@example.com",
        password: "password123",
      }),
    });
    assert.equal(res.status, 409);
  });

  it("POST /api/auth/login rejects wrong password and accepts valid login", async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "priya@example.com",
        password: "wrongpassword",
      }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "priya@example.com",
        password: "password123",
      }),
    });
    const okBody = await okRes.json();
    assert.equal(okRes.status, 200);
    assert.ok(okBody.token);
  });

  it("POST /api/applications validates required fields and creates record", async () => {
    const badRes = await fetch(`${baseUrl}/api/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ company: "", role: "A" }),
    });
    assert.equal(badRes.status, 400);

    const res = await fetch(`${baseUrl}/api/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        company: "Acme Corp",
        role: "Full Stack Engineer",
        status: "Applied",
        priority: "High",
        workMode: "Remote",
        location: "Bengaluru",
        salary: "18 LPA",
        jobUrl: "https://example.com/jobs/1",
        tags: ["React", "Node.js", "MongoDB"],
        notes: "Referred by alumni",
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.data.company, "Acme Corp");
    assert.equal(body.data.priority, "High");
    createdId = body.data._id;
  });

  it("GET /api/applications filters by search/priority and PATCH updates stats", async () => {
    const listRes = await fetch(
      `${baseUrl}/api/applications?search=React&priority=High`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(listBody.count, 1);

    const patchRes = await fetch(
      `${baseUrl}/api/applications/${createdId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: "Interview" }),
      }
    );
    assert.equal(patchRes.status, 200);

    const statsRes = await fetch(`${baseUrl}/api/applications/stats`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const statsBody = await statsRes.json();
    assert.equal(statsBody.data.total, 1);
    assert.equal(statsBody.data.byStatus.Interview, 1);
    assert.equal(statsBody.data.responseRate, 100);
  });

  it("GET /api/applications/:id rejects malformed ObjectId with 400", async () => {
    const res = await fetch(`${baseUrl}/api/applications/not-a-valid-id`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(res.status, 400);
  });

  it("DELETE /api/applications/:id deletes the record", async () => {
    const delRes = await fetch(`${baseUrl}/api/applications/${createdId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/api/applications/${createdId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(getRes.status, 404);
  });
});
