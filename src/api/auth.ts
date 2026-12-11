import { supabase } from "../lib/supabase";
import { deleteAccount } from "./profiles";
import { appUrl } from "../lib/urls";

// Supabase's messages are written for developers; these are for people.
function friendly(message: string): string {
  if (/invalid login credentials/i.test(message)) return "That email and password don't match.";
  if (/already registered/i.test(message)) return "An account with that email already exists.";
  if (/email not confirmed/i.test(message))
    return "Confirm your email first. Check your inbox for the link.";
  if (/password should be at least/i.test(message)) return "Use at least 8 characters.";
  if (/email rate limit/i.test(message))
    return "We couldn't send the email because the hourly email limit was reached. Try again later.";
  if (/rate limit/i.test(message)) return "Too many attempts. Wait a minute and try again.";
  return message;
}

async function run<R extends { error: { message: string } | null }>(promise: Promise<R>) {
  const result = await promise;
  if (result.error) throw new Error(friendly(result.error.message));
  return result;
}

export async function signUp(name: string, email: string, password: string) {
  const { data } = await run(
    supabase.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo: appUrl("/") },
    }),
  );
  // No session means the project requires email confirmation first.
  return { needsConfirmation: !data.session };
}

export async function signIn(email: string, password: string) {
  await run(supabase.auth.signInWithPassword({ email, password }));
}

// A private sandbox for people trying the app: no email, no password. The
// database fills it with a sample profile (see handle_new_user).
export async function startDemo() {
  const { error } = await supabase.auth.signInAnonymously();
  if (error) {
    throw new Error(
      /anonymous/i.test(error.message)
        ? "The demo is switched off right now. Create a free account instead."
        : friendly(error.message),
    );
  }
}

export async function signOut() {
  await run(supabase.auth.signOut());
}

// Used by "Delete account" and "End demo": demo sandboxes are anonymous
// accounts, so ending one deletes it rather than leaving sample data behind.
export async function deleteAccountAndSignOut() {
  await deleteAccount();
  // The account is already gone on the server, so only the local session needs clearing.
  await supabase.auth.signOut({ scope: "local" });
}

export async function sendPasswordReset(email: string) {
  await run(
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: appUrl("/reset-password"),
    }),
  );
}

export async function updatePassword(password: string) {
  await run(supabase.auth.updateUser({ password }));
}

// Returns true when Supabase is waiting for the new address to be confirmed.
export async function updateEmail(email: string) {
  const { data } = await run(
    supabase.auth.updateUser({ email }, { emailRedirectTo: appUrl("/settings") }),
  );
  return Boolean(data.user?.new_email);
}
