import { saleModel } from "../models/saleModel.js";
import { productModel } from "../models/productModel.js";
import { clientModel } from "../models/clientModel.js";
import { employeeModel } from "../models/employeeModel.js";
import { saleView } from "../views/saleView.js";
import { pdfService } from "../services/pdfService.js";

export const saleController = (() => {
  let callbacks = {};
  let lastDetail = null;

  async function init(options = {}) {
    callbacks = options;
    saleView.bindFormSubmit(handleSubmit);
    saleView.bindPdfClick(handleGeneratePdf);
    saleView.bindHistoryActions(handleHistoryAction);
    await Promise.all([loadSalesHistory(), refreshReferenceData()]);
  }

  async function handleSubmit(data) {
    const payload = parseSalePayload(data);
    if (!payload) {
      alert("Complete todos los campos de la venta con valores válidos");
      return;
    }

    try {
      const product = await productModel.findById(payload.productoID);
      if (product.stock < payload.cantidad) {
        alert("Stock insuficiente para la venta solicitada");
        return;
      }

      const subtotal = Number(product.precio) * payload.cantidad;

      await saleModel.create({
        producto: product.nombre,
        cliente: payload.cliente,
        empleado: payload.empleado,
        cantidad: payload.cantidad,
        total: subtotal,
      });

      await productModel.update(product.id, { stock: product.stock - payload.cantidad });

      lastDetail = {
        cliente: payload.cliente,
        empleado: payload.empleado,
        lineItems: [
          {
            producto: product.nombre,
            cantidad: payload.cantidad,
            subtotal,
          },
        ],
        total: subtotal,
      };

      saleView.renderDetail(lastDetail);
      saleView.resetForm();
      await Promise.all([loadSalesHistory(), refreshReferenceData()]);
      notifyInventoryChanged();
      notifyStatsChanged();
      alert("Venta registrada correctamente");
    } catch (error) {
      console.error("Error al registrar venta", error);
      alert("No se pudo registrar la venta");
    }
  }

  async function refreshReferenceData() {
    try {
      const [products, clients, employees] = await Promise.all([
        productModel.list(),
        clientModel.list(),
        employeeModel.list(),
      ]);
      saleView.renderOptions({ products, clients, employees });
    } catch (error) {
      console.error("Error al cargar catálogos para la venta", error);
      alert("No se pudieron cargar los catálogos de venta");
    }
  }

  async function handleHistoryAction(action, saleId) {
    if (action !== "pdf") {
      return;
    }

    try {
      const sale = await saleModel.findById(saleId);
      const detail = {
        cliente: sale.cliente,
        empleado: sale.empleado,
        lineItems: [
          {
            producto: sale.producto,
            cantidad: sale.cantidad,
            subtotal: sale.total,
          },
        ],
        total: sale.total,
        createdAt: sale.created_at,
        folio: sale.id,
      };
      pdfService.generateReceipt(detail);
    } catch (error) {
      console.error("No se pudo generar el PDF de la venta", error);
      alert("No se pudo generar el PDF de la venta seleccionada");
    }
  }

  async function loadSalesHistory() {
    try {
      const sales = await saleModel.list();
      saleView.renderHistory(sales);
    } catch (error) {
      console.error("Error al cargar ventas", error);
      alert("No se pudo cargar el historial de ventas");
    }
  }

  function parseSalePayload(data) {
    const productoID = Number(data.productoID);
    const cantidad = Number(data.cantidad);
    if (
      Number.isNaN(productoID) ||
      Number.isNaN(cantidad) ||
      cantidad <= 0 ||
      data.cliente === "" ||
      data.empleado === ""
    ) {
      return null;
    }

    return {
      productoID,
      cliente: data.cliente,
      empleado: data.empleado,
      cantidad,
    };
  }

  function handleGeneratePdf() {
    pdfService.generateReceipt(lastDetail);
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
