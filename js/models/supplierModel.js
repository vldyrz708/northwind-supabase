import { dbClient } from "../config/database.js";

const TABLE = "proveedores";

export const supplierModel = {
  async list() {
    const { data, error } = await dbClient.from(TABLE).select("*").order("id", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
  async create(supplier) {
    const { error } = await dbClient.from(TABLE).insert([supplier]);
    if (error) throw error;
  },
};
