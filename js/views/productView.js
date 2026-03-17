import { formatCurrency } from "../utils/format.js";

const selectors = {
  form: () => document.getElementById("productForm"),
  submitBtn: () => document.getElementById("productSubmitBtn"),
  tableBody: () => document.getElementById("tablaProductos"),
  inputs: {
    nombre: () => document.getElementById("productoNombre"),
    precio: () => document.getElementById("productoPrecio"),
    stock: () => document.getElementById("productoStock"),
    categoria: () => document.getElementById("productoCategoria"),
  },
};

function collectFormData() {
  return {
    nombre: selectors.inputs.nombre().value.trim(),
    precio: selectors.inputs.precio().value,
    stock: selectors.inputs.stock().value,
    categoria: selectors.inputs.categoria().value.trim(),
  };
}

export const productView = {
  bindFormSubmit(handler) {
    selectors.form().addEventListener("submit", (event) => {
      event.preventDefault();
      handler(collectFormData());
    });
  },
  bindTableActions(handler) {
    selectors.tableBody().addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      const id = Number(button.dataset.id);
      const action = button.dataset.action;
      if (!action || Number.isNaN(id)) return;
      handler(action, id);
    });
  },
  renderList(products) {
    selectors.tableBody().innerHTML = products
      .map(
        (product, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${product.nombre}</td>
          <td>${formatCurrency(product.precio)}</td>
          <td>${product.stock}</td>
          <td>${product.categoria}</td>
          <td class="table-actions">
            <button type="button" class="btn btn-warning btn-sm" data-action="edit" data-id="${product.id}">Editar</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${product.id}">Eliminar</button>
          </td>
        </tr>
      `
      )
      .join("");
  },
  fillForm(product) {
    selectors.inputs.nombre().value = product.nombre;
    selectors.inputs.precio().value = product.precio;
    selectors.inputs.stock().value = product.stock;
    selectors.inputs.categoria().value = product.categoria;
  },
  resetForm() {
    selectors.form().reset();
  },
  setSubmitLabel(label) {
    selectors.submitBtn().textContent = label;
  },
};
