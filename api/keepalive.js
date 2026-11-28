// Vercel 版保活接口（定时任务在 vercel.json 的 crons 中）
export default async function handler(req, res) {
  const url = String(process.env.SUPABASE_URL || "")
    .replace(/\/+$/, "")
    .replace(/\/(rest|storage)\/v1$/i, "")
    .replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) { res.status(200).send("skip"); return; }
  try {
    const r = await fetch(url + "/rest/v1/players?select=miner_id&limit=1", {
      headers: { apikey: key, authorization: "Bearer " + key }
    });
    res.status(200).send("ok " + r.status);
  } catch (err) {
    res.status(200).send("err");
  }
}
