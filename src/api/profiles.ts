import { supabase } from "../lib/supabase";
import type { Profile, PublicProfile } from "./types";

const COLUMNS = "id, username, name, headline, location, is_demo";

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
  if (error?.code === "23514") {
    if (/username/.test(error.message))
      throw new Error("Check the profile link: 3 to 30 lowercase letters, numbers or dashes.");
    throw new Error("Check your name, headline and location. One of them is too long.");
  }
  if (error) throw error;
  return data;
}

export async function deleteAccount() {
  const { error } = await supabase.rpc("delete_account");
  if (error) throw error;
}

export async function getPublicProfile(username: string): Promise<PublicProfile | null> {
  const { data, error } = await supabase.rpc("get_public_profile", { p_username: username });
  if (error) throw error;
  return data;
}
