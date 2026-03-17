import { dbClient } from "../config/database.js";

const TABLE = "ventas";

export const saleModel = {
  async list() {
    const { data, error } = await dbClient.from(TABLE).select("*").order("id", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
  async create(sale) {
    const { error } = await dbClient.from(TABLE).insert([sale]);
    if (error) throw error;
  },
  async findById(id) {
    const { data, error } = await dbClient.from(TABLE).select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },
};
