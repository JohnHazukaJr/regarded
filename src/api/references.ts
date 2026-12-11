import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type { NewRequest, Reference, RequestInfo } from "./types";

// Listed explicitly: the owner isn't allowed to read response_token, so select("*") is refused.
const COLUMNS =
  "id, referee_name, referee_email, relationship, company, note, status, body, requested_at, responded_at, last_emailed_at";

interface DbError {
  code?: string;
  message: string;
}

// Turns a database error from creating a request into something a person can act on.
export function requestErrorMessage(error: DbError): string {
  if (error.code === "23505") return "You already have a request waiting on that person.";
  // Raised on purpose by the database; these messages are written for people.
  if (error.code === "P0001") return error.message;
  if (error.code === "23514") {
    if (/email/.test(error.message)) return "Check the email address. It looks incomplete.";
    return "Check the name and company. Each needs 1 to 100 characters.";
  }
  return "Couldn't save the request. Check your connection and try again.";
}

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
  if (error) throw new Error(requestErrorMessage(error));
  return data;
}

export async function deleteReference(id: string) {
  const { error } = await supabase.from("job_references").delete().eq("id", id);
  if (error) throw error;
}

// The private link for a pending request, for owners who'd rather send it themselves.
export async function getRequestLink(id: string): Promise<string> {
  const { data, error } = await supabase.rpc("get_request_link", { p_reference_id: id });
  if (error || !data) throw new Error("Couldn't get the link. It may have been answered already.");
  return `${location.origin}/r/${data}`;
}

// Emails the referee their link. Resolves to when it was sent.
export async function sendRequestEmail(id: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ emailed_at: string }>("send-request", {
    body: { referenceId: id },
  });

  if (error) {
    // The function answers with a readable message in { error }.
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null);
      if (body && typeof body.error === "string") throw new Error(body.error);
    }
    throw new Error("The email didn't send.");
  }
  return data?.emailed_at ?? new Date().toISOString();
}

const TOKEN_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Returns null when the link is malformed or doesn't match a request.
export async function getRequest(token: string): Promise<RequestInfo | null> {
  if (!TOKEN_PATTERN.test(token)) return null;
  const { data, error } = await supabase.rpc("get_request", { p_token: token });
  if (error) throw error;
  return data;
}

export async function submitReference(token: string, body: string) {
  const { error } = await supabase.rpc("submit_reference", { p_token: token, p_body: body });
  if (error?.code === "P0001" || error?.code === "P0002") throw new Error(error.message);
  if (error)
    throw new Error("Couldn't submit your reference. Check your connection and try again.");
}
