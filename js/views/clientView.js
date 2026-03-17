const selectors = {
  form: () => document.getElementById("clientForm"),
  tableBody: () => document.getElementById("tablaClientes"),
  inputs: {
    nombre: () => document.getElementById("clienteNombre"),
    telefono: () => document.getElementById("clienteTelefono"),
    correo: () => document.getElementById("clienteCorreo"),
  },
};

export const clientView = {
  bindFormSubmit(handler) {
    selectors.form().addEventListener("submit", (event) => {
      event.preventDefault();
      handler({
        nombre: selectors.inputs.nombre().value.trim(),
        telefono: selectors.inputs.telefono().value.trim(),
        correo: selectors.inputs.correo().value.trim(),
      });
    });
  },
  resetForm() {
    selectors.form().reset();
  },
  renderList(clients) {
    selectors.tableBody().innerHTML = clients
      .map(
        (client, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${client.nombre}</td>
          <td>${client.telefono}</td>
          <td>${client.correo}</td>
        </tr>
      `
      )
      .join("");
  },
};
