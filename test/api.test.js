import "dotenv/config";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";

const uri = process.env.MONGO_URI_TEST;

// Un id con formato válido de MongoDB que no existe en la base
const ID_INEXISTENTE = "64b000000000000000000000";

// Datos de ejemplo
const servicio = (extra = {}) => ({
  name: "Corte de cabello",
  description: "Corte clásico",
  duration: 30,
  price: 8000,
  category: "Peluqueria",
  available: true,
  ...extra,
});

const reserva = {
  clientName: "Ana Perez",
  clientEmail: "ana@mail.com",
  date: "2026-12-20",
  time: "10:30",
};

describe(
  "API",
  { skip: !uri && "Falta MONGO_URI_TEST: tests de integración omitidos" },
  () => {
    let esSegura = false;

    before(async () => {
      await mongoose.connect(uri);

      // Seguridad: solo seguimos si la base es de tests
      if (!mongoose.connection.name.endsWith("_test")) {
        const nombre = mongoose.connection.name;
        await mongoose.disconnect();
        throw new Error(
          `La base "${nombre}" no termina en _test. Se cancelan los tests.`,
        );
      }
      esSegura = true;

      // Arrancamos siempre con la base de tests vacía
      await mongoose.connection.dropDatabase();

      // Los controllers usan io.emit(...) y en tests no hay sockets
      app.set("io", { emit: () => {} });
    });

    after(async () => {
      if (esSegura) await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });

    // ---------------------------------------------------------------- services
    describe("services", () => {
      let creado;

      it("GET /api/services responde 200 con una lista", async () => {
        const res = await request(app).get("/api/services");

        assert.equal(res.status, 200);
        assert.ok(Array.isArray(res.body.payload));
      });

      it("POST /api/services crea un servicio (201)", async () => {
        const res = await request(app).post("/api/services").send(servicio());

        assert.equal(res.status, 201);
        assert.equal(res.body.payload.name, "Corte de cabello");
        assert.ok(res.body.payload._id);
        creado = res.body.payload;
      });

      it("POST /api/services con datos inválidos responde 400 con detalles", async () => {
        const res = await request(app)
          .post("/api/services")
          .send(servicio({ price: -5, name: "" }));

        assert.equal(res.status, 400);
        assert.ok(res.body.error);
        assert.ok(res.body.details);
      });

      it("GET /api/services/:sid devuelve el servicio", async () => {
        const res = await request(app).get(`/api/services/${creado._id}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.payload._id, creado._id);
      });

      it("GET /api/services/:sid inexistente responde 404 con error", async () => {
        const res = await request(app).get(`/api/services/${ID_INEXISTENTE}`);

        assert.equal(res.status, 404);
        assert.ok(res.body.error);
      });

      it("PUT /api/services/:sid actualiza solo lo enviado", async () => {
        const res = await request(app)
          .put(`/api/services/${creado._id}`)
          .send({ price: 9500 });

        assert.equal(res.status, 200);
        assert.equal(res.body.payload.price, 9500);
        assert.equal(res.body.payload.name, "Corte de cabello");
      });

      describe("filtros, orden y paginación", () => {
        before(async () => {
          await request(app)
            .post("/api/services")
            .send(
              servicio({
                name: "Manicura",
                category: "Estetica",
                price: 5000,
                duration: 45,
                available: false,
              }),
            );
          await request(app)
            .post("/api/services")
            .send(
              servicio({
                name: "Tintura",
                price: 20000,
                duration: 90,
              }),
            );
        });

        it("filtra por category sin distinguir mayúsculas", async () => {
          const res = await request(app).get("/api/services?category=estetica");

          assert.equal(res.status, 200);
          assert.equal(res.body.total, 1);
          assert.equal(res.body.payload[0].name, "Manicura");
        });

        it("filtra por available", async () => {
          const res = await request(app).get("/api/services?available=false");

          assert.equal(res.status, 200);
          assert.ok(res.body.payload.length >= 1);
          assert.ok(res.body.payload.every((s) => s.available === false));
        });

        it("ordena por price de mayor a menor", async () => {
          const res = await request(app).get(
            "/api/services?sortBy=price&order=desc",
          );
          const precios = res.body.payload.map((s) => s.price);
          const ordenados = [...precios].sort((a, b) => b - a);

          assert.equal(res.status, 200);
          assert.deepEqual(precios, ordenados);
        });

        it("pagina los resultados", async () => {
          const res = await request(app).get("/api/services?page=1&limit=2");

          assert.equal(res.status, 200);
          assert.equal(res.body.payload.length, 2);
          assert.equal(res.body.total, 3);
          assert.equal(res.body.totalPages, 2);
          assert.equal(res.body.hasPrevPage, false);
          assert.equal(res.body.hasNextPage, true);
        });

        it("sortBy inválido responde 400", async () => {
          const res = await request(app).get("/api/services?sortBy=xyz");

          assert.equal(res.status, 400);
        });
      });

      it("DELETE /api/services/:sid elimina y luego da 404", async () => {
        const del = await request(app).delete(`/api/services/${creado._id}`);
        assert.equal(del.status, 200);

        const otra = await request(app).delete(`/api/services/${creado._id}`);
        assert.equal(otra.status, 404);
      });
    });

    // ---------------------------------------------------------------- bookings
    describe("bookings", () => {
      let booking;
      let service;

      before(async () => {
        const res = await request(app)
          .post("/api/services")
          .send(servicio({ name: "Barba" }));
        service = res.body.payload;
      });

      it("POST /api/bookings crea una reserva (201)", async () => {
        const res = await request(app).post("/api/bookings").send(reserva);

        assert.equal(res.status, 201);
        assert.ok(res.body.payload._id);
        booking = res.body.payload;
      });

      it("POST /api/bookings con datos inválidos responde 400", async () => {
        const res = await request(app)
          .post("/api/bookings")
          .send({ ...reserva, clientEmail: "no-es-un-email" });

        assert.equal(res.status, 400);
        assert.ok(res.body.details);
      });

      it("agregar el mismo servicio dos veces incrementa quantity", async () => {
        const url = `/api/bookings/${booking._id}/services/${service._id}`;

        await request(app).post(url);
        const res = await request(app).post(url);

        assert.equal(res.status, 200);
        assert.equal(res.body.payload.services.length, 1);
        assert.equal(res.body.payload.services[0].quantity, 2);
      });

      it("GET /api/bookings/:bid trae el servicio con populate", async () => {
        const res = await request(app).get(`/api/bookings/${booking._id}`);

        assert.equal(res.status, 200);
        assert.equal(res.body.payload.services[0].service.name, "Barba");
        assert.equal(res.body.payload.services[0].quantity, 2);
      });

      it("GET /api/bookings/:bid inexistente responde 404", async () => {
        const res = await request(app).get(`/api/bookings/${ID_INEXISTENTE}`);

        assert.equal(res.status, 404);
        assert.ok(res.body.error);
      });

      it("agregar con un sid mal formado responde 400", async () => {
        const res = await request(app).post(
          `/api/bookings/${booking._id}/services/abc`,
        );

        assert.equal(res.status, 400);
      });
    });

    // ---------------------------------------------------------------- messages
    describe("messages", () => {
      let booking;

      before(async () => {
        const res = await request(app).post("/api/bookings").send(reserva);
        booking = res.body.payload;
      });

      it("POST /api/messages crea un mensaje (201)", async () => {
        const res = await request(app)
          .post("/api/messages")
          .send({ booking: booking._id, content: "Hola, llego 5 min tarde" });

        assert.equal(res.status, 201);
        assert.equal(res.body.payload.content, "Hola, llego 5 min tarde");
      });

      it("POST /api/messages con body vacío responde 400", async () => {
        const res = await request(app).post("/api/messages").send({});

        assert.equal(res.status, 400);
        assert.ok(res.body.details);
      });

      it("POST /api/messages con una reserva inexistente responde 404", async () => {
        const res = await request(app)
          .post("/api/messages")
          .send({ booking: ID_INEXISTENTE, content: "Hola" });

        assert.equal(res.status, 404);
        assert.ok(res.body.error);
      });
    });
  },
);
