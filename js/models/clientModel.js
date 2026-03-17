import { dbClient } from "../config/database.js";

const TABLE = "clientes";

export const clientModel = {
  async list() {
    const { data, error } = await dbClient.from(TABLE).select("*").order("id", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
  async create(client) {
    const { error } = await dbClient.from(TABLE).insert([client]);
    if (error) throw error;
  },
};
