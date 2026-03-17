import { productController } from "./controllers/productController.js";
import { clientController } from "./controllers/clientController.js";
import { employeeController } from "./controllers/employeeController.js";
import { supplierController } from "./controllers/supplierController.js";
import { saleController } from "./controllers/saleController.js";
import { purchaseController } from "./controllers/purchaseController.js";
import { dashboardController } from "./controllers/dashboardController.js";

async function registerControllers() {
  const refreshDashboard = () => dashboardController.refresh();
  const refreshAllReferences = () => {
    saleController.refreshReferences();
    purchaseController.refreshReferences();
  };
  const refreshDashboardAndReferences = () => {
    refreshDashboard();
    refreshAllReferences();
  };

  await productController.init({
    onDataChanged: refreshDashboardAndReferences,
  });

  await clientController.init({
    onDataChanged: () => {
      refreshDashboard();
      saleController.refreshReferences();
    },
  });

  await employeeController.init({
    onDataChanged: refreshDashboardAndReferences,
  });

  await supplierController.init({
    onDataChanged: () => {
      refreshDashboard();
      purchaseController.refreshReferences();
    },
  });

  await saleController.init({
    onInventoryChanged: async () => {
      await productController.refreshList();
      refreshAllReferences();
    },
    onStatsChanged: refreshDashboard,
  });

  await purchaseController.init({
    onInventoryChanged: async () => {
      await productController.refreshList();
      refreshAllReferences();
    },
    onStatsChanged: refreshDashboard,
  });
}

async function bootstrap() {
  try {
    await dashboardController.init();
    await registerControllers();
  } catch (error) {
    console.error("Error al iniciar la aplicación", error);
    alert("No se pudo iniciar la aplicación");
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);
