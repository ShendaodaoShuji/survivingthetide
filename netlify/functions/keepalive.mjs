// 保活：每天访问一次 Supabase，避免免费项目因 7 天无活动被暂停
export const config = {
  path: "/api/keepalive",
  schedule: "0 4 * * *"
};

function base() {
  return String(process.env.SUPABASE_URL || "")
    .replace(/\/+$/, "")
    .replace(/\/(rest|storage)\/v1$/i, "")
    .replace(/\/+$/, "");
}

export default async () => {
  const url = base();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return new Response("skip", { status: 200 });
  try {
    const res = await fetch(url + "/rest/v1/players?select=miner_id&limit=1", {
      headers: { apikey: key, authorization: "Bearer " + key }
    });
    return new Response("ok " + res.status, { status: 200 });
  } catch (err) {
    return new Response("err " + (err && err.message ? err.message : ""), { status: 200 });
  }
};
