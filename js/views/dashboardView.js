const selectors = {
  productos: () => document.getElementById("totalProductos"),
  clientes: () => document.getElementById("totalClientes"),
  empleados: () => document.getElementById("totalEmpleados"),
  ventas: () => document.getElementById("totalVentas"),
};

export const dashboardView = {
  update(counts) {
    selectors.productos().textContent = counts.productos;
    selectors.clientes().textContent = counts.clientes;
    selectors.empleados().textContent = counts.empleados;
    selectors.ventas().textContent = counts.ventas;
  },
};
