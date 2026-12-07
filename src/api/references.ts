import { supabase } from "../lib/supabase";
import type { NewRequest, Reference } from "./types";

// Listed explicitly: the owner isn't allowed to read response_token, so select("*") is refused.
const COLUMNS =
  "id, referee_name, referee_email, relationship, company, note, status, body, requested_at, responded_at, last_emailed_at";

export async function listReferences(): Promise<Reference[]> {
  const { data, error } = await supabase
    .from("job_references")
    .select(COLUMNS)
    .order("requested_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function createRequest(request: NewRequest): Promise<Reference> {
  const { data, error } = await supabase
    .from("job_references")
    .insert(request)
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

export async function deleteReference(id: string) {
  const { error } = await supabase.from("job_references").delete().eq("id", id);
  if (error) throw error;
}
