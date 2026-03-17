import { purchaseModel } from "../models/purchaseModel.js";
import { productModel } from "../models/productModel.js";
import { supplierModel } from "../models/supplierModel.js";
import { employeeModel } from "../models/employeeModel.js";
import { purchaseView } from "../views/purchaseView.js";
import { pdfService } from "../services/pdfService.js";

export const purchaseController = (() => {
  let callbacks = {};

  async function init(options = {}) {
    callbacks = options;
    purchaseView.bindFormSubmit(handleSubmit);
    purchaseView.bindHistoryActions(handleHistoryAction);
    await Promise.all([loadPurchases(), refreshReferenceData()]);
  }

  async function handleSubmit(data) {
    const payload = parsePurchasePayload(data);
    if (!payload) {
      alert("Completa todos los campos de la compra con valores válidos");
      return;
    }

    try {
      const product = await productModel.findById(payload.productoID);
      const total = payload.cantidad * payload.costoUnitario;

      await purchaseModel.create({
        producto: product.nombre,
        proveedor: payload.proveedor,
        empleado: payload.empleado || null,
        cantidad: payload.cantidad,
        costo_unitario: payload.costoUnitario,
        total,
      });

      await productModel.update(product.id, { stock: product.stock + payload.cantidad });

      purchaseView.resetForm();
      await Promise.all([loadPurchases(), refreshReferenceData()]);
      notifyInventoryChanged();
      notifyStatsChanged();
      alert("Compra registrada correctamente");
    } catch (error) {
      console.error("Error al registrar compra", error);
      alert("No se pudo registrar la compra");
    }
  }

  function parsePurchasePayload(data) {
    const productoID = Number(data.productoID);
    const cantidad = Number(data.cantidad);
    const costoUnitario = Number(data.costoUnitario);
    if (
      Number.isNaN(productoID) ||
      Number.isNaN(cantidad) ||
      Number.isNaN(costoUnitario) ||
      cantidad <= 0 ||
      costoUnitario < 0 ||
      data.proveedor === ""
    ) {
      return null;
    }

    return {
      productoID,
      proveedor: data.proveedor,
      empleado: data.empleado,
      cantidad,
      costoUnitario,
    };
  }

  async function refreshReferenceData() {
    try {
      const [products, suppliers, employees] = await Promise.all([
        productModel.list(),
        supplierModel.list(),
        employeeModel.list(),
      ]);
      purchaseView.renderOptions({ products, suppliers, employees });
    } catch (error) {
      console.error("Error al cargar catálogos de compra", error);
      alert("No se pudieron cargar los catálogos de compra");
    }
  }

  async function loadPurchases() {
    try {
      const purchases = await purchaseModel.list();
      purchaseView.renderHistory(purchases);
    } catch (error) {
      console.error("Error al cargar compras", error);
      alert("No se pudo cargar el historial de compras");
    }
  }

  async function handleHistoryAction(action, purchaseId) {
    if (action !== "pdf") {
      return;
    }

    try {
      const purchase = await purchaseModel.findById(purchaseId);
      const detail = {
        cliente: purchase.proveedor,
        empleado: purchase.empleado,
        lineItems: [
          {
            producto: purchase.producto,
            cantidad: purchase.cantidad,
            subtotal: purchase.total,
          },
        ],
        total: purchase.total,
        createdAt: purchase.created_at,
        folio: purchase.id,
      };

      pdfService.generateReceipt(detail, {
        brand: "Sistema de Compras",
        subtitle: "orden de compra",
        primaryTitle: "Proveedor",
        primaryFieldLabel: "Nombre",
        secondaryTitle: "Registró",
        secondaryFieldLabel: "Empleado",
        itemLabel: "Producto",
        quantityLabel: "Cantidad",
        amountLabel: "Costo",
        subtotalLabel: "Subtotal",
        totalLabel: "Total comprado",
        footerMessage: "Gracias por abastecernos",
        contactInfo: "Compras: compras@example.com | (55) 9876 5432",
        fileName: `compra_${String(purchase.id).padStart(5, "0")}.pdf`,
      });
    } catch (error) {
      console.error("No se pudo generar el PDF de la compra", error);
      alert("No se pudo generar el PDF de la compra seleccionada");
    }
  }

  function notifyInventoryChanged() {
    if (typeof callbacks.onInventoryChanged === "function") {
      callbacks.onInventoryChanged();
    }
  }

  function notifyStatsChanged() {
    if (typeof callbacks.onStatsChanged === "function") {
      callbacks.onStatsChanged();
    }
  }

  return { init, refreshReferences: refreshReferenceData };
})();
