import request from "supertest";
import { initApp } from "../start.js";

let app;

beforeAll(async () => {
  app = await initApp();
});

describe("Auth routes", () => {
  const email = `test${Date.now()}@test.com`;
  test("register and login", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email,
      password: "Pass123!",
      role: "sales",
    });
    expect(reg.statusCode).toBe(200);
    expect(reg.body).toHaveProperty("email", email);

    const login = await request(app).post("/api/auth/login").send({
      email,
      password: "Pass123!",
    });
    expect(login.statusCode).toBe(200);
    expect(login.body).toHaveProperty("token");
    expect(login.body).toHaveProperty("user");
  });
});
