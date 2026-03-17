const selectors = {
  form: () => document.getElementById("supplierForm"),
  tableBody: () => document.getElementById("tablaProveedores"),
  inputs: {
    nombre: () => document.getElementById("proveedorNombre"),
    empresa: () => document.getElementById("proveedorEmpresa"),
    telefono: () => document.getElementById("proveedorTelefono"),
    correo: () => document.getElementById("proveedorCorreo"),
  },
};

export const supplierView = {
  bindFormSubmit(handler) {
    selectors.form().addEventListener("submit", (event) => {
      event.preventDefault();
      handler({
        nombre: selectors.inputs.nombre().value.trim(),
        empresa: selectors.inputs.empresa().value.trim(),
        telefono: selectors.inputs.telefono().value.trim(),
        correo: selectors.inputs.correo().value.trim(),
      });
    });
  },
  resetForm() {
    selectors.form().reset();
  },
  renderList(suppliers) {
    selectors.tableBody().innerHTML = suppliers
      .map(
        (supplier, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${supplier.nombre}</td>
          <td>${supplier.empresa}</td>
          <td>${supplier.telefono}</td>
          <td>${supplier.correo}</td>
        </tr>
      `
      )
      .join("");
  },
};
