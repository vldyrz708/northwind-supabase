import { supplierModel } from "../models/supplierModel.js";
import { supplierView } from "../views/supplierView.js";

export const supplierController = (() => {
  let callbacks = {};

  async function init(options = {}) {
    callbacks = options;
    supplierView.bindFormSubmit(handleSubmit);
    await loadSuppliers();
  }

  async function handleSubmit(data) {
    if (!isValid(data)) {
      alert("Completa todos los datos del proveedor");
      return;
    }

    try {
      await supplierModel.create(data);
      supplierView.resetForm();
      await loadSuppliers();
      notifyDataChanged();
    } catch (error) {
      console.error("Error al guardar proveedor", error);
      alert("No se pudo guardar el proveedor");
    }
  }

  async function loadSuppliers() {
    try {
      const suppliers = await supplierModel.list();
      supplierView.renderList(suppliers);
    } catch (error) {
      console.error("Error al cargar proveedores", error);
      alert("No se pudieron cargar los proveedores");
    }
  }

  function isValid(payload) {
    return payload.nombre !== "" && payload.empresa !== "" && payload.telefono !== "" && payload.correo !== "";
  }

  function notifyDataChanged() {
    if (typeof callbacks.onDataChanged === "function") {
      callbacks.onDataChanged();
    }
  }

  return { init };
})();
