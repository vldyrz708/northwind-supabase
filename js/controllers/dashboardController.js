import { metricsModel } from "../models/metricsModel.js";
import { dashboardView } from "../views/dashboardView.js";

const TABLES = Object.freeze({
  productos: "productos",
  clientes: "clientes",
  empleados: "empleados",
  ventas: "ventas",
});

export const dashboardController = (() => {
  async function init() {
    await refresh();
  }

  async function refresh() {
    try {
      const [productos, clientes, empleados, ventas] = await Promise.all([
        metricsModel.fetchCount(TABLES.productos),
        metricsModel.fetchCount(TABLES.clientes),
        metricsModel.fetchCount(TABLES.empleados),
        metricsModel.fetchCount(TABLES.ventas),
      ]);

      dashboardView.update({ productos, clientes, empleados, ventas });
    } catch (error) {
      console.error("Error al actualizar el dashboard", error);
    }
  }

  return { init, refresh };
})();
