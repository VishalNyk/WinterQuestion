import "server-only";
import { createClient } from "@supabase/supabase-js";

export interface ResponseRow {
  id: string;
  name: string;
  answer: string;
  created_at: string;
}

export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY");
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  });
}
