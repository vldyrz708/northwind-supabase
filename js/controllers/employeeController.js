import { employeeModel } from "../models/employeeModel.js";
import { employeeView } from "../views/employeeView.js";

export const employeeController = (() => {
  let callbacks = {};

  async function init(options = {}) {
    callbacks = options;
    employeeView.bindFormSubmit(handleSubmit);
    await loadEmployees();
  }

  async function handleSubmit(data) {
    if (!isValid(data)) {
      alert("Complete todos los datos del empleado");
      return;
    }

    try {
      await employeeModel.create(data);
      employeeView.resetForm();
      await loadEmployees();
      notifyDataChanged();
    } catch (error) {
      console.error("Error al guardar empleado", error);
      alert("No se pudo guardar el empleado");
    }
  }

  async function loadEmployees() {
    try {
      const employees = await employeeModel.list();
      employeeView.renderList(employees);
    } catch (error) {
      console.error("Error al cargar empleados", error);
      alert("No se pudieron cargar los empleados");
    }
  }

  function isValid(payload) {
    return payload.nombre !== "" && payload.puesto !== "";
  }

  function notifyDataChanged() {
    if (typeof callbacks.onDataChanged === "function") {
      callbacks.onDataChanged();
    }
  }

  return { init };
})();
