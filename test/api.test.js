import "dotenv/config";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";

// Se ejecuta UNA vez, antes de todos los tests
before(async () => {
  const uri = process.env.MONGO_URI_TEST;
  if (!uri) throw new Error("Falta MONGO_URI_TEST en el .env");

  await mongoose.connect(uri);

  // Los controllers usan io.emit(...), y en los tests no hay servidor de sockets.
  // Ponemos un "falso" que no hace nada:
  app.set("io", { emit: () => {} });
});

// Se ejecuta UNA vez, después de todos los tests
after(async () => {
  // Borramos la base SOLO si es la de test (seguridad)
  if (mongoose.connection.name.includes("test")) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

// "describe" agrupa tests; "it" es un test individual
describe("services", () => {
  it("GET /api/services responde 200 con una lista", async () => {
    const res = await request(app).get("/api/services");

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.payload));
  });
});
