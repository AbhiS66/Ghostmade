import { and, count, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { projectBriefs } from "@/db/schema";
import { plans, concepts, effects, directions } from "@/app/studio/data";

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
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get("sec-fetch-site") === "cross-site") {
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
  const { id, email, plan, project, example, extras } = result.data;
  try {
    const db = getDb();
    const fields = {
      id, email, project,
      capHours: plan==="custom"?result.data.capHours ?? null:null,
      plan: plans.find(p => p.id === plan)!.label,
      example: [concepts.find(c=>c.id===example)?.name,result.data.stylePick&&directions.find(d=>d.id===result.data.stylePick)?.name+" style"].filter(Boolean).join(" · ")||null,
      extras: effects.filter(e => extras.includes(e.id)).map(e => e.title),
    };
    // A retry of an acknowledged write must never produce a second lead.
    async function acknowledgeRetry() {
      const [saved] = await db.select().from(projectBriefs).where(eq(projectBriefs.id, id)).limit(1);
      if(!saved)return null;
      if (saved.capHours !== fields.capHours || saved.email !== fields.email || saved.project !== fields.project || saved.plan !== fields.plan ||
        saved.example !== fields.example || saved.extras.join() !== fields.extras.join()) {
        return response(409, "The brief changed. Please send it again.");
      }
      return response(200);
    }
    const existing=await acknowledgeRetry();
    if(existing)return existing;
    const [recent] = await db.select({ total: count() }).from(projectBriefs)
      .where(and(eq(projectBriefs.email, email), gt(projectBriefs.receivedAt, new Date(Date.now() - 3600000))));
    if (recent.total >= 5) return response(429, "Too many briefs in a short time. Please try again in an hour.");
    const [added]=await db.insert(projectBriefs).values({ ...fields, receivedAt: new Date() }).onConflictDoNothing().returning({id:projectBriefs.id});
    // Simultaneous requests with the same ID can both finish the initial read first.
    if (!added) return (await acknowledgeRetry()) ?? response(503, "We couldn’t confirm the save. Please retry.");
    return response(201);
  } catch {
    return response(503, "We couldn’t save your brief. Your details are still here. Please try again.");
  }
}
