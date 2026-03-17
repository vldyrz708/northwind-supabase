import { formatCurrency } from "../utils/format.js";

const selectors = {
  form: () => document.getElementById("purchaseForm"),
  inputs: {
    producto: () => document.getElementById("compraProducto"),
    proveedor: () => document.getElementById("compraProveedor"),
    empleado: () => document.getElementById("compraEmpleado"),
    cantidad: () => document.getElementById("compraCantidad"),
    costo: () => document.getElementById("compraCosto"),
  },
  historyTable: () => document.getElementById("tablaCompras"),
};

export const purchaseView = {
  bindFormSubmit(handler) {
    selectors.form().addEventListener("submit", (event) => {
      event.preventDefault();
      handler({
        productoID: selectors.inputs.producto().value,
        proveedor: selectors.inputs.proveedor().value,
        empleado: selectors.inputs.empleado().value,
        cantidad: selectors.inputs.cantidad().value,
        costoUnitario: selectors.inputs.costo().value,
      });
    });
  },
  bindHistoryActions(handler) {
    selectors.historyTable().addEventListener("click", (event) => {
      const button = event.target.closest("button[data-purchase-action]");
      if (!button) return;
      const purchaseId = Number(button.dataset.purchaseId);
      if (Number.isNaN(purchaseId)) return;
      handler(button.dataset.purchaseAction, purchaseId);
    });
  },
  renderOptions({ products = [], suppliers = [], employees = [] }) {
    const productSelect = selectors.inputs.producto();
    const previousProduct = productSelect.value;
    productSelect.innerHTML = [
      '<option value="">Selecciona un producto</option>',
      ...products.map((product) => `<option value="${product.id}">${product.nombre} (Stock: ${product.stock})</option>`),
    ].join("");
    productSelect.value = products.some((product) => String(product.id) === previousProduct) ? previousProduct : "";

    const supplierSelect = selectors.inputs.proveedor();
    const previousSupplier = supplierSelect.value;
    supplierSelect.innerHTML = [
      '<option value="">Selecciona un proveedor</option>',
      ...suppliers.map((supplier) => `<option value="${supplier.nombre}">${supplier.nombre} - ${supplier.empresa}</option>`),
    ].join("");
    supplierSelect.value = suppliers.some((supplier) => supplier.nombre === previousSupplier) ? previousSupplier : "";

    const employeeSelect = selectors.inputs.empleado();
    const previousEmployee = employeeSelect.value;
    employeeSelect.innerHTML = [
      '<option value="">Empleado (opcional)</option>',
      ...employees.map((employee) => `<option value="${employee.nombre}">${employee.nombre}</option>`),
    ].join("");
    employeeSelect.value = employees.some((employee) => employee.nombre === previousEmployee) ? previousEmployee : "";
  },
  renderHistory(purchases) {
    selectors.historyTable().innerHTML = purchases
      .map(
        (purchase, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${purchase.producto}</td>
          <td>${purchase.proveedor}</td>
          <td>${purchase.cantidad}</td>
          <td>${formatCurrency(purchase.costo_unitario)}</td>
          <td>${formatCurrency(purchase.total)}</td>
          <td>
            <button type="button" class="btn btn-outline-secondary btn-sm" data-purchase-action="pdf" data-purchase-id="${purchase.id}">
              PDF
            </button>
          </td>
        </tr>
      `
      )
      .join("");
  },
  resetForm() {
    selectors.form().reset();
    selectors.inputs.producto().value = "";
    selectors.inputs.proveedor().value = "";
    selectors.inputs.empleado().value = "";
  },
};
