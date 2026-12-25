import { drizzle } from "drizzle-orm/sqlite-proxy";
import * as schema from "./schema";

type D1Response = {
  success: boolean;
  result: { success: boolean; results: { rows: unknown[][] } }[];
};

// Next.js runs outside Workers, so use D1's HTTP API for the same database.
export function getDb() {
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, CLOUDFLARE_API_TOKEN } = process.env;
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_D1_DATABASE_ID || !CLOUDFLARE_API_TOKEN) {
    throw new Error("Missing Cloudflare D1 credentials.");
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${CLOUDFLARE_D1_DATABASE_ID}/raw`;
  return drizzle(async (sql, params) => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("D1 request failed.");
    const { success, result } = await response.json() as D1Response;
    if (!success || !result?.[0]?.success) throw new Error("D1 query failed.");
    return { rows: result[0].results.rows };
  }, { schema });
}
