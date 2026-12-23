const express = require("express");
const db = require("../db");
const { validarProducto } = require("../validaciones");
const { verificarToken, permitirRoles } = require("../middleware/auth");

const router = express.Router();
const soloAdmin = [verificarToken, permitirRoles("admin")];

router.get("/", (req, res) => {
  db.all("SELECT * FROM productos ORDER BY id DESC", [], (err, filas) => {
    if (err) return res.status(500).json({ mensaje: "Error al consultar" });
    res.json(filas);
  });
});

router.get("/:id", (req, res) => {
  db.get("SELECT * FROM productos WHERE id = ?", [req.params.id], (err, fila) => {
    if (err) return res.status(500).json({ mensaje: "Error al consultar" });
    if (!fila) return res.status(404).json({ mensaje: "Producto no encontrado" });
    res.json(fila);
  });
});

router.post("/", soloAdmin, (req, res) => {
  const { nombre, descripcion = "", precio, imagen = "imagenes/cafeteria.jpg" } =
    req.body || {};
  const errores = validarProducto({ nombre, precio });
  if (errores.length > 0) {
    return res.status(400).json({ mensaje: "Datos invalidos", errores });
  }
  const sql =
    "INSERT INTO productos (nombre, descripcion, precio, imagen) VALUES (?, ?, ?, ?)";
  db.run(sql, [nombre.trim(), descripcion, precio, imagen], function (err) {
    if (err) return res.status(500).json({ mensaje: "Error al crear" });
    res.status(201).json({
      id: this.lastID,
      nombre: nombre.trim(),
      descripcion,
      precio,
      imagen,
    });
  });
});

router.put("/:id", soloAdmin, (req, res) => {
  const { nombre, descripcion = "", precio, imagen = "imagenes/cafeteria.jpg" } =
    req.body || {};
  const errores = validarProducto({ nombre, precio });
  if (errores.length > 0) {
    return res.status(400).json({ mensaje: "Datos invalidos", errores });
  }
  const sql =
    "UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, imagen = ? WHERE id = ?";
  db.run(
    sql,
    [nombre.trim(), descripcion, precio, imagen, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ mensaje: "Error al actualizar" });
      if (this.changes === 0) {
        return res.status(404).json({ mensaje: "Producto no encontrado" });
      }
      res.json({ id: Number(req.params.id), nombre: nombre.trim(), precio });
    }
  );
});

router.delete("/:id", soloAdmin, (req, res) => {
  db.run("DELETE FROM productos WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ mensaje: "Error al eliminar" });
    if (this.changes === 0) {
      return res.status(404).json({ mensaje: "Producto no encontrado" });
    }
    res.json({ mensaje: "Producto eliminado" });
  });
});

module.exports = router;
