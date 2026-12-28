const API = "";
const salida = document.getElementById("salidaApi");
const estadoSesion = document.getElementById("estadoSesion");

const getToken = () => localStorage.getItem("cafe_token");
const setToken = (t) => (t ? localStorage.setItem("cafe_token", t) : localStorage.removeItem("cafe_token"));

function leerRolDesdeToken(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)).rol || "desconocido";
  } catch {
    return "desconocido";
  }
}

function pintarEstado(usuario) {
  if (!usuario) {
    estadoSesion.textContent = "Sesión: no autenticado (sin token)";
    return;
  }
  estadoSesion.textContent = `Sesión: ${usuario.correo || usuario.nombre || "activa"} | rol: ${usuario.rol || "desconocido"}`;
}

async function peticion(ruta, opciones = {}) {
  const token = getToken();
  const headers = { "Content-Type": "application/json", ...(opciones.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${ruta}`, { ...opciones, headers });
  const texto = await res.text();
  let data;
  try { data = JSON.parse(texto); } catch { data = texto; }

  salida.textContent = `HTTP ${res.status} ${res.statusText}\n` + JSON.stringify(data, null, 2);
  return { status: res.status, data };
}

document.getElementById("formLogin").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  const { status, data } = await peticion("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(body)
  });
  if (status === 200 && data.token) {
    setToken(data.token);
    pintarEstado({ correo: body.correo, rol: data.usuario?.rol || data.rol || leerRolDesdeToken(data.token) });
  }
});

document.getElementById("formRegistro").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  await peticion("/api/auth/registro", { method: "POST", body: JSON.stringify(body) });
});

document.getElementById("btnLogout").addEventListener("click", () => {
  setToken(null);
  pintarEstado(null);
  salida.textContent = "Sesión cerrada.";
});

document.getElementById("btnListar").addEventListener("click", () => peticion("/api/productos"));

document.getElementById("formCrear").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  body.precio = Number(body.precio);
  await peticion("/api/productos", { method: "POST", body: JSON.stringify(body) });
});

document.getElementById("btnEditar").addEventListener("click", async () => {
  const id = document.getElementById("prodId").value;
  await peticion(`/api/productos/${id}`, {
    method: "PUT",
    body: JSON.stringify({ nombre: "Producto Editado Demo", precio: 3.5 })
  });
});

document.getElementById("btnEliminar").addEventListener("click", async () => {
  const id = document.getElementById("prodId").value;
  await peticion(`/api/productos/${id}`, { method: "DELETE" });
});

const tokenInicial = getToken();
pintarEstado(tokenInicial ? { correo: "token guardado", rol: leerRolDesdeToken(tokenInicial) } : null);