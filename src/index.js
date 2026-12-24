const CONTOH = `𝗖𝗔𝗡𝗩𝗔 𝗛𝗘𝗔𝗗 𝟭 𝗕𝗨𝗟𝗔𝗡

📧 : 
🗝️ : 

— dilarang aktifkan link invite
— dilarang spam invite
— dilarang klik stay on canva pro
— 𝗺𝗮𝗸𝘀𝗶𝗺𝗮𝗹 𝗶𝗻𝘃𝗶𝘁𝗲 𝟭𝟬𝟬 𝗺𝗲𝗺𝗯𝗲𝗿

note: jangan simpan data pribadi atau data penting di akun admin/head canva untuk mengindari terjadi hal buruk seperti lock/disable tidak bisa login.

‼️ akun violation tidak termasuk tanggung jawab seller ‼️`;

async function siapkan(db) {
  const ada = await db.prepare("SELECT name FROM sqlite_master WHERE name='snk'").first();
  if (ada) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS snk (id INTEGER PRIMARY KEY, n TEXT NOT NULL UNIQUE, t TEXT NOT NULL)").run();
  await db.prepare("INSERT OR IGNORE INTO snk (n,t) VALUES (?,?)").bind("Canva Head 1 Bulan", CONTOH).run();
}

async function api(request, env) {
  if (!env.DB) return Response.json({ error: "Binding DB belum dipasang" }, { status: 500 });
  try {
    await siapkan(env.DB);
    const m = request.method;
    if (m === "GET") {
      const { results } = await env.DB.prepare("SELECT id,n,t FROM snk ORDER BY n").all();
      return Response.json(results, { headers: { "Cache-Control": "no-store" } });
    }
    if (m === "POST") {
      const { id, n, t } = await request.json();
      if (typeof n !== "string" || typeof t !== "string" || !n.trim() || !t.trim())
        return Response.json({ error: "Nama dan S&K wajib diisi" }, { status: 400 });
      if (id) await env.DB.prepare("UPDATE snk SET n=?, t=? WHERE id=?").bind(n, t, id).run();
      else await env.DB.prepare("INSERT INTO snk (n,t) VALUES (?,?) ON CONFLICT(n) DO UPDATE SET t=excluded.t").bind(n, t).run();
      return Response.json({ ok: true });
    }
    if (m === "DELETE") {
      const id = new URL(request.url).searchParams.get("id");
      await env.DB.prepare("DELETE FROM snk WHERE id=?").bind(id).run();
      return Response.json({ ok: true });
    }
    return new Response("Method tidak didukung", { status: 405 });
  } catch (e) {
    return Response.json({ error: "Gagal (cek nama aplikasi tidak dobel)" }, { status: 500 });
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/api/snk") return api(request, env);
    return env.ASSETS.fetch(request);
  }
};
