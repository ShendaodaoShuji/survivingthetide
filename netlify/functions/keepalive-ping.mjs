// 手动 / 客户端触发保活：GET /api/keepalive
export const config = { path: "/api/keepalive" };

function base() {
  return String(process.env.SUPABASE_URL || "")
    .replace(/\/+$/, "")
    .replace(/\/(rest|storage)\/v1$/i, "")
    .replace(/\/+$/, "");
}

export default async (request) => {
  if (request && request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,OPTIONS" }
    });
  }
  const url = base();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const headers = { "content-type": "text/plain; charset=utf-8", "access-control-allow-origin": "*", "cache-control": "no-store" };
  if (!url || !key) return new Response("skip", { status: 200, headers });
  try {
    const res = await fetch(url + "/rest/v1/players?select=miner_id&limit=1", {
      headers: { apikey: key, authorization: "Bearer " + key }
    });
    return new Response("ok " + res.status, { status: 200, headers });
  } catch (err) {
    return new Response("err " + (err && err.message ? err.message : ""), { status: 200, headers });
  }
};
