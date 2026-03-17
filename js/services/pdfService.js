import { formatCurrency } from "../utils/format.js";

const defaultConfig = Object.freeze({
  brand: "Sistema de Ventas",
  subtitle: "nota de venta",
  primaryTitle: "Datos del cliente",
  primaryFieldLabel: "Nombre",
  secondaryTitle: "Atendido por",
  secondaryFieldLabel: "Empleado",
  itemLabel: "Producto",
  quantityLabel: "Cantidad",
  amountLabel: "Subtotal",
  subtotalLabel: "Subtotal",
  totalLabel: "Total a pagar",
  footerMessage: "Gracias por su confianza",
  contactInfo: "Contacto: ventas@example.com | (55) 1234 5678",
  fileName: "nota_venta.pdf",
  accentColor: { r: 15, g: 54, b: 153 },
});

export const pdfService = {
  generateReceipt(detail, config = {}) {
    if (!detail) {
      alert("No hay datos suficientes para generar el PDF");
      return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert("La librería de PDF no está disponible");
      return;
    }

    const settings = {
      ...defaultConfig,
      ...config,
      accentColor: {
        r: config.accentColor?.r ?? defaultConfig.accentColor.r,
        g: config.accentColor?.g ?? defaultConfig.accentColor.g,
        b: config.accentColor?.b ?? defaultConfig.accentColor.b,
      },
    };

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const headerHeight = 35;
    const lightGray = { r: 245, g: 247, b: 250 };
    const referenceDate = detail.createdAt ? new Date(detail.createdAt) : new Date();
    const formattedDate = referenceDate.toLocaleString("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    const folio = detail.folio ? String(detail.folio).padStart(5, "0") : "-";

    // Header band with branding
    doc.setFillColor(settings.accentColor.r, settings.accentColor.g, settings.accentColor.b);
    doc.rect(0, 0, pageWidth, headerHeight, "F");
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text(settings.brand, margin, 18);
    doc.setFontSize(11);
    doc.text(settings.subtitle, margin, 24);

    doc.setFontSize(12);
    doc.text(`Folio: ${folio}`, pageWidth - margin, 16, { align: "right" });
    doc.text(`Fecha: ${formattedDate}`, pageWidth - margin, 24, { align: "right" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    const infoTop = headerHeight + 10;
    doc.text(settings.primaryTitle, margin, infoTop);
    doc.setFontSize(10);
    doc.text(`${settings.primaryFieldLabel}: ${detail.cliente || "-"}`, margin, infoTop + 6);

    doc.setFontSize(12);
    doc.text(settings.secondaryTitle, pageWidth / 2, infoTop);
    doc.setFontSize(10);
    doc.text(`${settings.secondaryFieldLabel}: ${detail.empleado || "-"}`, pageWidth / 2, infoTop + 6);

    const tableTop = infoTop + 16;
    const tableWidth = pageWidth - margin * 2;
    const colWidths = [tableWidth * 0.5, tableWidth * 0.2, tableWidth * 0.3];
    const rowHeight = 9;

    // Table header
    doc.setFillColor(lightGray.r, lightGray.g, lightGray.b);
    doc.rect(margin, tableTop, tableWidth, rowHeight, "F");
    doc.setFontSize(11);
    doc.text(settings.itemLabel, margin + 2, tableTop + 6);
    doc.text(settings.quantityLabel, margin + colWidths[0] + 2, tableTop + 6);
    doc.text(settings.amountLabel, margin + colWidths[0] + colWidths[1] + 2, tableTop + 6);

    // Table rows
    doc.setFontSize(10);
    const items = detail.lineItems ?? [];
    let currentY = tableTop;
    items.forEach((item) => {
      currentY += rowHeight;
      doc.rect(margin, currentY, tableWidth, rowHeight);
      doc.text(item.producto || "-", margin + 2, currentY + 6);
      doc.text(String(item.cantidad ?? 0), margin + colWidths[0] + 2, currentY + 6);
      doc.text(formatCurrency(item.subtotal ?? 0), margin + colWidths[0] + colWidths[1] + 2, currentY + 6);
    });

    if (items.length === 0) {
      currentY += rowHeight;
      doc.rect(margin, currentY, tableWidth, rowHeight);
      doc.text("Sin partidas registradas", margin + 2, currentY + 6);
    }

    const totalsY = currentY + rowHeight + 10;
    doc.setFontSize(12);
    doc.setFont(undefined, "bold");
    doc.text(`${settings.subtotalLabel}: ${formatCurrency(detail.total ?? 0)}`, pageWidth - margin, totalsY, {
      align: "right",
    });
    doc.text(`${settings.totalLabel}: ${formatCurrency(detail.total ?? 0)}`, pageWidth - margin, totalsY + 7, {
      align: "right",
    });
    doc.setFont(undefined, "normal");

    doc.setDrawColor(settings.accentColor.r, settings.accentColor.g, settings.accentColor.b);
    doc.line(margin, totalsY + 12, pageWidth - margin, totalsY + 12);
    doc.setFontSize(10);
    doc.text(settings.footerMessage, margin, totalsY + 20);
    doc.text(settings.contactInfo, margin, totalsY + 26);

    doc.save(settings.fileName);
  },
};
