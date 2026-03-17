const { createClient } = supabase;

const SUPABASE_CONFIG = Object.freeze({
  url: "https://aqfcosgproftxqnzptsj.supabase.co",
  anonKey: "sb_publishable_Q3VWzgI_h7P3FxaUN1RMJw_zzX6HnZ7",
});

export const dbClient = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
