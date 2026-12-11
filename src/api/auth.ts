import { supabase } from "../lib/supabase";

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
      options: { data: { name }, emailRedirectTo: `${location.origin}/` },
    }),
  );
  // No session means the project requires email confirmation first.
  return { needsConfirmation: !data.session };
}

export async function signIn(email: string, password: string) {
  await run(supabase.auth.signInWithPassword({ email, password }));
}

export async function signOut() {
  await run(supabase.auth.signOut());
}

export async function sendPasswordReset(email: string) {
  await run(
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/reset-password`,
    }),
  );
}

export async function updatePassword(password: string) {
  await run(supabase.auth.updateUser({ password }));
}

// Returns true when Supabase is waiting for the new address to be confirmed.
export async function updateEmail(email: string) {
  const { data } = await run(
    supabase.auth.updateUser({ email }, { emailRedirectTo: `${location.origin}/settings` }),
  );
  return Boolean(data.user?.new_email);
}
