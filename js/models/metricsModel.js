import { dbClient } from "../config/database.js";

export const metricsModel = {
  async fetchCount(table) {
    const { count, error } = await dbClient.from(table).select("*", { count: "exact", head: true });
    if (error) throw error;
    return count ?? 0;
  },
};
