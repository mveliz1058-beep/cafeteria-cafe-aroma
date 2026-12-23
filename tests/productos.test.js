const request = require("supertest");
const app = require("../app");
const db = require("../src/db");

let tokenAdmin;
let tokenUsuario;

beforeAll(async () => {
  await db.listo;

  await request(app).post("/api/auth/registro").send({
    nombre: "Admin Aroma",
    correo: "admin@cafearoma.test",
    password: "admin12345",
  });

  await new Promise((resolve, reject) => {
    db.run(
      "UPDATE usuarios SET rol = 'admin' WHERE correo = 'admin@cafearoma.test'",
      (err) => (err ? reject(err) : resolve())
    );
  });

  await request(app).post("/api/auth/registro").send({
    nombre: "Cliente",
    correo: "cliente@cafearoma.test",
    password: "cliente123",
  });

  const resAdmin = await request(app).post("/api/auth/login").send({
    correo: "admin@cafearoma.test",
    password: "admin12345",
  });
  tokenAdmin = resAdmin.body.token;

  const resUser = await request(app).post("/api/auth/login").send({
    correo: "cliente@cafearoma.test",
    password: "cliente123",
  });
  tokenUsuario = resUser.body.token;
});

afterAll((done) => {
  db.close(done);
});

describe("API /api/productos", () => {
  test("POST sin token responde 401", async () => {
    const res = await request(app)
      .post("/api/productos")
      .send({ nombre: "Mocaccino", precio: 2.5 });
    expect(res.status).toBe(401);
  });

  test("POST con rol usuario responde 403", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenUsuario}`)
      .send({ nombre: "Frappe", precio: 2.5 });
    expect(res.status).toBe(403);
  });

  test("POST con admin y datos validos responde 201", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({
        nombre: "Croissant",
        precio: 1.5,
        imagen: "imagenes/croissant.jpg",
      });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
  });

  test("POST con datos invalidos responde 400", async () => {
    const res = await request(app)
      .post("/api/productos")
      .set("Authorization", `Bearer ${tokenAdmin}`)
      .send({ nombre: "A", precio: -1 });
    expect(res.status).toBe(400);
  });

  test("DELETE de id inexistente responde 404", async () => {
    const res = await request(app)
      .delete("/api/productos/999999")
      .set("Authorization", `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(404);
  });
});
