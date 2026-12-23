const { validarProducto } = require("../src/validaciones");

describe("validarProducto", () => {
  test("acepta un producto de cafeteria valido", () => {
    expect(validarProducto({ nombre: "Cafe Americano", precio: 1.5 })).toEqual([]);
  });

  test("rechaza precio negativo", () => {
    const errores = validarProducto({ nombre: "Capuchino", precio: -2 });
    expect(errores).toHaveLength(1);
  });
});
