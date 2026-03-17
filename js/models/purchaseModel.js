import { dbClient } from "../config/database.js";

const TABLE = "compras";

export const purchaseModel = {
  async list() {
    const { data, error } = await dbClient.from(TABLE).select("*").order("id", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
  async create(purchase) {
    const { error } = await dbClient.from(TABLE).insert([purchase]);
    if (error) throw error;
  },
  async findById(id) {
    const { data, error } = await dbClient.from(TABLE).select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },
};
