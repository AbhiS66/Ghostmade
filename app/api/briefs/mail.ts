import { briefText, type BriefFields } from "@/lib/brief";
import { salesEmail } from "@/lib/site";

// Without D1, limit new briefs per email on each warm server instance.
const attempts = new Map<string, Map<string, number>>();

export function allowEmailAttempt(email: string, id: string) {
  const now = Date.now();
  if (attempts.size >= 1000) {
    for (const [address, entries] of attempts) {
      if ([...entries.values()].every(expiry => expiry <= now)) attempts.delete(address);
    }
    if (attempts.size >= 1000 && !attempts.has(email)) return false;
  }
  const entries = attempts.get(email) ?? new Map<string, number>();
  for (const [key, expiry] of entries) {
    if (expiry <= now) entries.delete(key);
  }
  if (entries.has(id)) return true;
  if (entries.size >= 5) return false;
  entries.set(id, now + 3600000);
  attempts.set(email, entries);
  return true;
}

export async function sendBrief(apiKey: string, id: string, fields: BriefFields) {
  const reference = "GM-" + id.slice(0, 8).toUpperCase();
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "Ghostmade/1.0 (https://www.ghostmade.in)",
      "Idempotency-Key": `ghostmade-brief/${id}`,
    },
    body: JSON.stringify({
      from: "Ghostmade <creator@ghostmade.in>",
      to: [salesEmail],
      reply_to: fields.email,
      subject: `[${reference}] ${fields.plan} enquiry`,
      text: briefText(fields),
    }),
    signal: AbortSignal.timeout(8000),
  });
  const data = await result.json().catch(() => null) as { id?: string; name?: string } | null;
  if (result.status === 409 && data?.name === "invalid_idempotent_request") return "conflict";
  if (!result.ok || !data?.id) {
    console.error("Brief email rejected", result.status, typeof data?.name === "string" && /^[a-z_]{1,60}$/.test(data.name) ? data.name : "unrecognized response");
    throw new Error("Email could not be confirmed.");
  }
  return "accepted";
}
