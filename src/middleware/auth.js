const jwt = require("jsonwebtoken");
const { SECRETO } = require("../config");

function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || "";
  const [tipo, token] = encabezado.split(" ");
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ mensaje: "Debe iniciar sesion" });
  }
  try {
    req.usuario = jwt.verify(token, SECRETO);
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: "Token invalido o expirado" });
  }
}

function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: "No tiene permisos" });
    }
    next();
  };
}

module.exports = { verificarToken, permitirRoles };
