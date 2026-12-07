import { supabase } from "../lib/supabase";
import type { ViewStats } from "./types";

export async function getViewStats(): Promise<ViewStats> {
  const { data, error } = await supabase.rpc("profile_view_stats");
  if (error) throw error;
  return data;
}

export async function recordView(username: string) {
  // A failed view count should never break the page, so errors are ignored.
  await supabase.rpc("record_view", { p_username: username });
}
