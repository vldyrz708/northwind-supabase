import { dbClient } from "../config/database.js";

const TABLE = "empleados";

export const employeeModel = {
  async list() {
    const { data, error } = await dbClient.from(TABLE).select("*").order("id", { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
  async create(employee) {
    const { error } = await dbClient.from(TABLE).insert([employee]);
    if (error) throw error;
  },
};
