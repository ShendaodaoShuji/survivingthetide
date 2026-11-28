// 一次性清理：删除旧版遗留的匿名账号（用完即删）
export const config = { path: "/api/purge-ghost" };

const TOKEN = "tide-purge-7f3a9c";
const NICK = "神叨叨书记";

function base() {
  return String(process.env.SUPABASE_URL || "")
    .replace(/\/+$/, "")
    .replace(/\/(rest|storage)\/v1$/i, "")
    .replace(/\/+$/, "");
}

export default async (request) => {
  const url = new URL(request.url);
  const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  if (url.searchParams.get("key") !== TOKEN) {
    return new Response(JSON.stringify({ ok: false, error: "forbidden" }), { status: 403, headers });
  }
  const sb = base();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!sb || !key) {
    return new Response(JSON.stringify({ ok: false, error: "server_misconfigured" }), { status: 500, headers });
  }
  const auth = {
    apikey: key,
    authorization: "Bearer " + key,
    "content-type": "application/json",
    prefer: "return=representation"
  };
  const filter = "nickname=eq." + encodeURIComponent(NICK);
  const out = { ok: true, leaderboard: 0, players: 0 };

  try {
    const lb = await fetch(sb + "/rest/v1/leaderboard?" + filter, { method: "DELETE", headers: auth });
    const lbRows = await lb.json().catch(() => []);
    out.leaderboard = Array.isArray(lbRows) ? lbRows.length : 0;
    out.leaderboardStatus = lb.status;

    const pl = await fetch(sb + "/rest/v1/players?" + filter, { method: "DELETE", headers: auth });
    const plRows = await pl.json().catch(() => []);
    out.players = Array.isArray(plRows) ? plRows.length : 0;
    out.playersStatus = pl.status;
  } catch (err) {
    out.ok = false;
    out.error = err && err.message ? err.message : "fetch_failed";
  }

  return new Response(JSON.stringify(out), { status: 200, headers });
};
