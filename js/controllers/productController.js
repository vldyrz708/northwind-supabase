import { productModel } from "../models/productModel.js";
import { productView } from "../views/productView.js";

const BUTTON_LABELS = Object.freeze({
  save: "Guardar",
  update: "Actualizar",
});

export const productController = (() => {
  const state = {
    editingId: null,
    cache: [],
    callbacks: {},
  };

  async function init(options = {}) {
    state.callbacks = options;
    productView.bindFormSubmit(handleFormSubmit);
    productView.bindTableActions(handleTableAction);
    productView.setSubmitLabel(BUTTON_LABELS.save);
    await loadProducts();
  }

  async function loadProducts() {
    try {
      state.cache = await productModel.list();
      productView.renderList(state.cache);
    } catch (error) {
      console.error("Error al cargar productos", error);
      alert("No se pudieron cargar los productos");
    }
  }

  async function handleFormSubmit(formData) {
    const payload = parseProductPayload(formData);
    if (!isValidProductPayload(payload)) {
      alert("Complete todos los campos del producto con valores válidos");
      return;
    }

    try {
      if (state.editingId) {
        await productModel.update(state.editingId, payload);
      } else {
        await productModel.create(payload);
      }

      await loadProducts();
      resetFormState();
      notifyDataChanged();
    } catch (error) {
      console.error("Error al guardar el producto", error);
      alert("No se pudo guardar el producto");
    }
  }

  function parseProductPayload(data) {
    return {
      nombre: data.nombre,
      precio: Number(data.precio),
      stock: Number(data.stock),
      categoria: data.categoria,
    };
  }

  function isValidProductPayload(payload) {
    return (
      payload.nombre !== "" &&
      payload.categoria !== "" &&
      Number.isFinite(payload.precio) &&
      payload.precio >= 0 &&
      Number.isInteger(payload.stock) &&
      payload.stock >= 0
    );
  }

  function handleTableAction(action, productId) {
    if (action === "edit") {
      startEdit(productId);
      return;
    }

    if (action === "delete") {
      removeProduct(productId);
    }
  }

  function startEdit(productId) {
    const product = state.cache.find((item) => item.id === productId);
    if (!product) return;

    state.editingId = productId;
    productView.fillForm(product);
    productView.setSubmitLabel(BUTTON_LABELS.update);
  }

  async function removeProduct(productId) {
    try {
      await productModel.remove(productId);
      if (state.editingId === productId) {
        resetFormState();
      }
      await loadProducts();
      notifyDataChanged();
    } catch (error) {
      console.error("Error al eliminar producto", error);
      alert("No se pudo eliminar el producto");
    }
  }

  function resetFormState() {
    state.editingId = null;
    productView.resetForm();
    productView.setSubmitLabel(BUTTON_LABELS.save);
  }

  function notifyDataChanged() {
    if (typeof state.callbacks.onDataChanged === "function") {
      state.callbacks.onDataChanged();
    }
  }

  return {
    init,
    refreshList: loadProducts,
  };
})();
