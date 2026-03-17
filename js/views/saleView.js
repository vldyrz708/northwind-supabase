import { formatCurrency } from "../utils/format.js";

const selectors = {
  form: () => document.getElementById("saleForm"),
  inputs: {
    producto: () => document.getElementById("ventaProducto"),
    cliente: () => document.getElementById("ventaCliente"),
    empleado: () => document.getElementById("ventaEmpleado"),
    cantidad: () => document.getElementById("ventaCantidad"),
  },
  detail: {
    cliente: () => document.getElementById("detalleCliente"),
    empleado: () => document.getElementById("detalleEmpleado"),
    tableBody: () => document.getElementById("detalleTabla"),
    total: () => document.getElementById("totalVenta"),
  },
  historyTable: () => document.getElementById("tablaVentas"),
  pdfButton: () => document.getElementById("generatePdfBtn"),
};

export const saleView = {
  bindFormSubmit(handler) {
    selectors.form().addEventListener("submit", (event) => {
      event.preventDefault();
      handler({
        productoID: selectors.inputs.producto().value,
        cliente: selectors.inputs.cliente().value.trim(),
        empleado: selectors.inputs.empleado().value.trim(),
        cantidad: selectors.inputs.cantidad().value,
      });
    });
  },
  bindPdfClick(handler) {
    selectors.pdfButton().addEventListener("click", handler);
  },
  bindHistoryActions(handler) {
    selectors.historyTable().addEventListener("click", (event) => {
      const button = event.target.closest("button[data-sale-action]");
      if (!button) return;
      const saleId = Number(button.dataset.saleId);
      if (Number.isNaN(saleId)) return;
      handler(button.dataset.saleAction, saleId);
    });
  },
  renderDetail(detail) {
    const lineItems = detail.lineItems ?? [];
    selectors.detail.cliente().textContent = detail.cliente;
    selectors.detail.empleado().textContent = detail.empleado;
    selectors.detail.tableBody().innerHTML = lineItems
      .map(
        (item) => `
        <tr>
          <td>${item.producto}</td>
          <td>${item.cantidad}</td>
          <td>${formatCurrency(item.subtotal)}</td>
        </tr>
      `
      )
      .join("");
    selectors.detail.total().textContent = formatCurrency(detail.total ?? 0);
  },
  resetForm() {
    selectors.form().reset();
    selectors.inputs.producto().value = "";
    selectors.inputs.cliente().value = "";
    selectors.inputs.empleado().value = "";
  },
  renderHistory(sales) {
    selectors.historyTable().innerHTML = sales
      .map(
        (sale, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${sale.producto}</td>
          <td>${sale.cliente}</td>
          <td>${sale.empleado}</td>
          <td>${sale.cantidad}</td>
          <td>${formatCurrency(sale.total)}</td>
          <td>
            <button type="button" class="btn btn-outline-secondary btn-sm" data-sale-action="pdf" data-sale-id="${sale.id}">
              PDF
            </button>
          </td>
        </tr>
      `
      )
      .join("");
  },
  renderOptions({ products = [], clients = [], employees = [] }) {
    const productSelect = selectors.inputs.producto();
    const previousProduct = productSelect.value;
    const productOptions = [
      '<option value="">Selecciona un producto</option>',
      ...products.map(
        (product) => `
          <option value="${product.id}">
            ${product.nombre} (Stock: ${product.stock}) - ${formatCurrency(product.precio)}
          </option>
        `
      ),
    ];
    productSelect.innerHTML = productOptions.join("");
    if (previousProduct && products.some((product) => String(product.id) === previousProduct)) {
      productSelect.value = previousProduct;
    } else {
      productSelect.value = "";
    }

    const clientSelect = selectors.inputs.cliente();
    const previousClient = clientSelect.value;
    const clientOptions = [
      '<option value="">Selecciona un cliente</option>',
      ...clients.map((client) => `<option value="${client.nombre}">${client.nombre}</option>`),
    ];
    clientSelect.innerHTML = clientOptions.join("");
    clientSelect.value = clients.some((client) => client.nombre === previousClient) ? previousClient : "";

    const employeeSelect = selectors.inputs.empleado();
    const previousEmployee = employeeSelect.value;
    const employeeOptions = [
      '<option value="">Selecciona un empleado</option>',
      ...employees.map((employee) => `<option value="${employee.nombre}">${employee.nombre}</option>`),
    ];
    employeeSelect.innerHTML = employeeOptions.join("");
    employeeSelect.value = employees.some((employee) => employee.nombre === previousEmployee) ? previousEmployee : "";
  },
};
