import { supabase } from "../lib/supabase";
import type { Profile } from "./types";

const COLUMNS = "id, username, name, headline, location";

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", userId).single();
  if (error) throw error;
  return data;
}

export type ProfileChanges = Pick<Profile, "username" | "name" | "headline" | "location">;

export async function updateProfile(userId: string, changes: ProfileChanges): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .update(changes)
    .eq("id", userId)
    .select(COLUMNS)
    .single();

  if (error?.code === "23505") throw new Error("That profile link is already taken.");
  if (error?.code === "23514")
    throw new Error("Check the profile link: 3 to 30 letters, numbers or dashes.");
  if (error) throw error;
  return data;
}

export async function deleteAccount() {
  const { error } = await supabase.rpc("delete_account");
  if (error) throw error;
}
