import { supabase } from "../lib/supabase";
import type { NewRequest, Reference, RequestInfo } from "./types";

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

const TOKEN_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Returns null when the link is malformed or doesn't match a request.
export async function getRequest(token: string): Promise<RequestInfo | null> {
  if (!TOKEN_PATTERN.test(token)) return null;
  const { data, error } = await supabase.rpc("get_request", { p_token: token });
  if (error) throw error;
  return data;
}

export async function submitReference(token: string, name: string, body: string) {
  const { error } = await supabase.rpc("submit_reference", {
    p_token: token,
    p_name: name,
    p_body: body,
  });
  if (error?.code === "P0002") throw new Error(error.message);
  if (error) throw new Error("Couldn't submit your reference. Try again in a moment.");
}
