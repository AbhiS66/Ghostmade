import { and, count, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { briefFields, type BriefFields } from "@/lib/brief";
import { directory } from "@/app/guides/directory";
import { resources } from "@/app/search";
import { allowEmailAttempt, sendBrief } from "./mail";
import { getDb } from "@/db";
import { projectBriefs } from "@/db/schema";
import { plans, servicePlans, concepts, effects, directions } from "@/app/studio/data";

// A submission page helps us see which guides produce enquiries. Never log raw referrers.
const publicPaths = new Set(["/", "/portfolio", ...resources.map(p => p.path),
  ...directory.map(g => "/" + g.slug), ...servicePlans.map(p => "/services/" + p.slug)]);

function submittedFrom(request: Request) {
  const referrer = request.headers.get("referer");
  if (!referrer) return "unknown";
  try {
    const page = new URL(referrer);
    if (page.host === request.headers.get("host") && publicPaths.has(page.pathname)) return page.pathname;
  } catch { /* A referrer is optional. */ }
  return "unknown";
}

const schema = z.object({
  id: z.string().uuid(),
  email: z.string().trim().toLowerCase().email().max(254),
  plan: z.string().refine(id => plans.some(p => p.id === id)),
  project: z.string().trim().min(8).max(2000),
  example: z.string().refine(id => concepts.some(c => c.id === id)).nullable(),
  extras: z.array(z.string().refine(id => effects.some(e => e.id === id))).max(effects.length),
  stylePick:z.string().refine(id=>directions.some(d=>d.id===id)).optional(),
  capHours: z.number().int().min(1).max(80).optional(),
  fax: z.literal(""),
}).strict().refine(data=>data.capHours===undefined||data.plan==="custom").refine(data=>new Set(data.extras).size===data.extras.length);

const response = (status: number, message?: string) =>
  Response.json({ ok: status < 300, message }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // Next can normalize loopback addresses in request.url. Match the browser's original host and port.
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  if ((origin && origin !== `${url.protocol}//${host}`) || request.headers.get("sec-fetch-site") === "cross-site") {
    return response(403, "Please send your brief from the Ghostmade site.");
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return response(415, "Use the project form to send a brief.");
  }
  const limit = 16000;
  if (Number(request.headers.get("content-length")) > limit) return response(413, "Please shorten the brief.");
  let payload: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return response(400, "Your brief was empty.");
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return response(413, "Please shorten the brief.");
      }
      text += decoder.decode(value, { stream: true });
    }
    payload = JSON.parse(text + decoder.decode());
  } catch {
    return response(400, "We couldn’t read your brief. Please try again.");
  }

  const result = schema.safeParse(payload);
  if (!result.success) return response(400, "Check your email and add a little more detail about the project.");
  const { id, email } = result.data;
  const fields = briefFields(result.data);
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const db = getDb();
  if (!apiKey && !db) {
    console.error("Brief delivery unavailable: no email or storage configured");
    return unavailable();
  }

  let status = 201;
  if (db) {
    try {
      status = await saveBrief(db, id, fields);
      if (status === 409) return conflict();
      if (status === 429) return rateLimited();
    } catch {
      console.error("Could not store project brief");
      return unavailable();
    }
  } else if (!allowEmailAttempt(email, id)) {
    return rateLimited();
  }

  if (apiKey) {
    try {
      // Retry after an interrupted send even if the database write succeeded.
      // Resend deduplicates identical requests with the same brief ID.
      if (await sendBrief(apiKey, id, fields) === "conflict") return conflict();
    } catch (error) {
      // Keep delivery diagnostics in server logs without exposing provider details to the browser.
      console.error("Brief email delivery failed", error instanceof Error ? error.name : "Unknown error");
      return unavailable();
    }
  }
  console.info("Brief accepted", { page: submittedFrom(request), plan: result.data.plan, reference: id.slice(0, 8).toUpperCase() });
  return response(status);
}

const unavailable = () => response(503, "We couldn’t confirm delivery. Your details are still here. Try again or send by email.");
const conflict = () => response(409, "The brief changed. Please send it again.");
const rateLimited = () => response(429, "Too many briefs in a short time. Please try again in an hour.");

async function saveBrief(db: NonNullable<ReturnType<typeof getDb>>, id: string, fields: BriefFields) {
  async function checkExisting() {
    const [saved] = await db.select().from(projectBriefs).where(eq(projectBriefs.id, id)).limit(1);
    if (!saved) return null;
    return saved.capHours === fields.capHours && saved.email === fields.email &&
      saved.project === fields.project && saved.plan === fields.plan &&
      saved.example === fields.example && saved.extras.join() === fields.extras.join() ? 200 : 409;
  }
  const existing = await checkExisting();
  if (existing) return existing;

  const [recent] = await db.select({ total: count() }).from(projectBriefs)
    .where(and(eq(projectBriefs.email, fields.email), gt(projectBriefs.receivedAt, new Date(Date.now() - 3600000))));
  if (recent.total >= 5) return 429;

  const [added] = await db.insert(projectBriefs).values({ id, ...fields, receivedAt: new Date() })
    .onConflictDoNothing().returning({ id: projectBriefs.id });
  if (added) return 201;
  // A concurrent submission can win the insert after the initial read.
  const concurrent = await checkExisting();
  if (!concurrent) throw new Error("Could not confirm brief insert.");
  return concurrent;
}
