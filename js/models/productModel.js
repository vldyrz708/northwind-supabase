import { dbClient } from "../config/database.js";

const TABLE = "productos";

export const productModel = {
  async list() {
    const { data, error } = await dbClient.from(TABLE).select("*").order("id", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
  async create(product) {
    const { error } = await dbClient.from(TABLE).insert([product]);
    if (error) throw error;
  },
  async update(id, product) {
    const { error } = await dbClient.from(TABLE).update(product).eq("id", id);
    if (error) throw error;
  },
  async remove(id) {
    const { error } = await dbClient.from(TABLE).delete().eq("id", id);
    if (error) throw error;
  },
  async findById(id) {
    const { data, error } = await dbClient.from(TABLE).select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },
};
