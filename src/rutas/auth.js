const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { SECRETO } = require("../config");

const router = express.Router();

router.post("/registro", async (req, res) => {
  const { nombre, correo, password } = req.body || {};
  if (!nombre || !correo || !password || password.length < 8) {
    return res.status(400).json({ mensaje: "Datos incompletos o clave < 8" });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)";
    db.run(sql, [nombre.trim(), correo.trim().toLowerCase(), hash], function (err) {
      if (err && err.message.includes("UNIQUE")) {
        return res.status(409).json({ mensaje: "El correo ya esta registrado" });
      }
      if (err) {
        return res.status(500).json({ mensaje: "Error al registrar usuario" });
      }
      res.status(201).json({
        id: this.lastID,
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        rol: "usuario",
      });
    });
  } catch (err) {
    res.status(500).json({ mensaje: "Error interno" });
  }
});

router.post("/login", (req, res) => {
  const { correo, password } = req.body || {};
  if (!correo || !password) {
    return res.status(400).json({ mensaje: "Correo y clave obligatorios" });
  }
  db.get(
    "SELECT * FROM usuarios WHERE correo = ?",
    [correo.trim().toLowerCase()],
    async (err, usuario) => {
      if (err) {
        return res.status(500).json({ mensaje: "Error al consultar usuario" });
      }
      const valido =
        usuario && (await bcrypt.compare(password, usuario.password));
      if (!valido) {
        return res.status(401).json({ mensaje: "Credenciales incorrectas" });
      }
      const datos = {
        id: usuario.id,
        nombre: usuario.nombre,
        rol: usuario.rol,
      };
      const token = jwt.sign(datos, SECRETO, { expiresIn: "2h" });
      res.json({ token, usuario: datos });
    }
  );
});

module.exports = router;
