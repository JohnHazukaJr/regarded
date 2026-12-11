// Emails a referee the private link for one of the caller's pending requests.
//
// Deploy:  supabase functions deploy send-request
// Secrets: supabase secrets set RESEND_API_KEY=... EMAIL_FROM="Regarded <requests@your-domain>" APP_URL=https://your-app
//
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.

import { createClient } from "npm:@supabase/supabase-js@2";

const RESEND_DELAY_HOURS = 24;
const DAILY_LIMIT = 20;

const relationshipLabels: Record<string, string> = {
  manager: "manager",
  coworker: "coworker",
  direct_report: "direct report",
  client: "client",
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function env(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

interface Letter {
  ownerName: string;
  refereeName: string;
  role: string;
  company: string;
  note: string;
  link: string;
}

function compose({ ownerName, refereeName, role, company, note, link }: Letter) {
  const first = refereeName.split(/\s+/)[0] ?? refereeName;
  const subject = `${ownerName} asked you for a reference`;

  const text = [
    `Hi ${first},`,
    "",
    `${ownerName} listed you as their ${role} at ${company} and asked you for a reference on Regarded.`,
    ...(note ? ["", `Their note: "${note}"`] : []),
    "",
    "It takes a few minutes and you don't need an account. What you write is dated and saved to their profile, so they won't need to ask you again.",
    "",
    `Write the reference: ${link}`,
    "",
    "If you don't know this person, you can ignore this email.",
  ].join("\n");

  const html = `<!doctype html>
<html><body style="margin:0;padding:32px 16px;background:#f5f5f2;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#16181b">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e4e3df;border-radius:8px;padding:32px">
    <p style="font-family:Georgia,serif;font-size:20px;font-weight:600;margin:0 0 24px">Regarded</p>
    <p style="margin:0 0 16px">Hi ${escapeHtml(first)},</p>
    <p style="margin:0 0 16px">${escapeHtml(ownerName)} listed you as their ${escapeHtml(role)} at ${escapeHtml(company)} and asked you for a reference.</p>
    ${
      note
        ? `<p style="margin:0 0 16px;padding:12px 16px;background:#f5f5f2;border-radius:6px">"${escapeHtml(note)}"</p>`
        : ""
    }
    <p style="margin:0 0 24px">It takes a few minutes and you don't need an account. What you write is dated and saved to their profile, so they won't need to ask you again.</p>
    <p style="margin:0 0 24px"><a href="${escapeHtml(link)}" style="display:inline-block;background:#1f3d8f;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:6px">Write the reference</a></p>
    <p style="margin:0;font-size:13px;color:#686e76">If you don't know this person, you can ignore this email.</p>
  </div>
</body></html>`;

  return { subject, text, html };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });

  try {
    const url = env("SUPABASE_URL");
    const authHeader = req.headers.get("Authorization") ?? "";

    // Who is asking, checked with their own token.
    const asUser = createClient(url, env("SUPABASE_ANON_KEY"), {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: auth } = await asUser.auth.getUser();
    const user = auth.user;
    if (!user) return reply(401, { error: "Sign in again and retry." });
    if (user.is_anonymous) {
      return reply(403, { error: "Demo accounts don't send email. Copy the link instead." });
    }

    const { referenceId } = await req.json().catch(() => ({}));
    if (typeof referenceId !== "string") return reply(400, { error: "Missing referenceId" });

    // The service role can read the response token, which clients can't.
    const admin = createClient(url, env("SUPABASE_SERVICE_ROLE_KEY"));

    const { data: ref } = await admin
      .from("job_references")
      .select(
        "id, referee_name, referee_email, relationship, company, note, status, last_emailed_at, response_token",
      )
      .eq("id", referenceId)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (!ref) return reply(404, { error: "That request doesn't exist anymore." });
    if (ref.status !== "pending") return reply(409, { error: "They've already answered." });

    if (ref.last_emailed_at) {
      const hours = (Date.now() - new Date(ref.last_emailed_at).getTime()) / 36e5;
      if (hours < RESEND_DELAY_HOURS) {
        return reply(429, {
          error: `Already emailed in the last ${RESEND_DELAY_HOURS} hours. Give them a little time.`,
        });
      }
    }

    const since = new Date(Date.now() - 864e5).toISOString();
    const { count } = await admin
      .from("job_references")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .gt("last_emailed_at", since);
    if ((count ?? 0) >= DAILY_LIMIT) {
      return reply(429, { error: "You've sent a lot of requests today. Try again tomorrow." });
    }

    const { data: owner } = await admin.from("profiles").select("name").eq("id", user.id).single();

    const appUrl = env("APP_URL").replace(/\/+$/, "");
    const letter = compose({
      ownerName: owner?.name ?? "Someone",
      refereeName: ref.referee_name,
      role: relationshipLabels[ref.relationship] ?? "colleague",
      company: ref.company,
      note: ref.note,
      link: `${appUrl}/r/${ref.response_token}`,
    });

    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env("EMAIL_FROM"),
        to: [ref.referee_email],
        reply_to: user.email,
        subject: letter.subject,
        text: letter.text,
        html: letter.html,
      }),
    });

    if (!sent.ok) {
      console.error("Resend error", sent.status, await sent.text());
      return reply(502, { error: "The email service didn't accept the message." });
    }

    const emailedAt = new Date().toISOString();
    await admin.from("job_references").update({ last_emailed_at: emailedAt }).eq("id", ref.id);

    return reply(200, { emailed_at: emailedAt });
  } catch (err) {
    console.error(err);
    return reply(500, { error: "Couldn't send the email." });
  }
});
