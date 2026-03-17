import { clientModel } from "../models/clientModel.js";
import { clientView } from "../views/clientView.js";

export const clientController = (() => {
  let callbacks = {};

  async function init(options = {}) {
    callbacks = options;
    clientView.bindFormSubmit(handleSubmit);
    await loadClients();
  }

  async function handleSubmit(data) {
    if (!isValid(data)) {
      alert("Complete todos los datos del cliente");
      return;
    }

    try {
      await clientModel.create(data);
      clientView.resetForm();
      await loadClients();
      notifyDataChanged();
    } catch (error) {
      console.error("Error al guardar cliente", error);
      alert("No se pudo guardar el cliente");
    }
  }

  async function loadClients() {
    try {
      const clients = await clientModel.list();
      clientView.renderList(clients);
    } catch (error) {
      console.error("Error al cargar clientes", error);
      alert("No se pudieron cargar los clientes");
    }
  }

  function isValid(payload) {
    return payload.nombre !== "" && payload.telefono !== "" && payload.correo !== "";
  }

  function notifyDataChanged() {
    if (typeof callbacks.onDataChanged === "function") {
      callbacks.onDataChanged();
    }
  }

  return { init };
})();
