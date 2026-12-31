// Penjaga password untuk Cloudflare Pages. Berjalan sebelum SEMUA file (halaman, gambar, video, font).
// Password tidak disimpan di sini: isi di Cloudflare, Settings > Variables and Secrets, nama PASSWORD.
// Mengganti PASSWORD (lalu deploy ulang) otomatis mengeluarkan semua orang yang sudah masuk.
const KUKI = 'kaleidoskop', HARI = 30, MIN = 7;
const enc = new TextEncoder();

async function tanda(kunci, pesan) {
  const k = await crypto.subtle.importKey('raw', enc.encode(kunci), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(pesan)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
function sama(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function sudahMasuk(request, sandi) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${KUKI}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`));
  return !!m && Number(m[1]) > Date.now() && sama(m[2], await tanda(sandi, 'masuk|' + m[1]));
}

const TUTUP = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' };
function halaman(status, pesan, form = true) {
  return new Response(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Kaleidoskop DMR 2026</title><style>
*{box-sizing:border-box;margin:0}body{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#C9DDF8;color:#0B1B3B;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{width:100%;max-width:400px;background:#fff;box-shadow:0 18px 50px rgba(9,23,64,.18)}
.p{height:12px;background:linear-gradient(90deg,#1E4FE0 0 25%,#FFB81C 25% 50%,#F2553D 50% 75%,#157F63 75%)}
.i{padding:36px 32px 34px}h1{font-size:34px;line-height:1.05;letter-spacing:-.03em;font-weight:800}
.s{margin:10px 0 28px}label{display:block;font-weight:600;margin-bottom:8px}
input{width:100%;font:inherit;padding:13px 14px;border:1.5px solid #0B1B3B;border-radius:8px;background:#fff;color:inherit}
button{width:100%;margin-top:14px;font:inherit;font-weight:700;padding:14px;border:0;border-radius:8px;background:#0B1B3B;color:#fff;cursor:pointer}
input:focus-visible,button:focus-visible{outline:3px solid #FFB81C;outline-offset:2px}
.g{margin-top:14px;color:#B3261E;font-weight:600}
</style></head><body><main><div class="p"></div><div class="i"><h1>Kaleidoskop DMR&nbsp;2026</h1>${form ? `<p class="s">Masukkan password untuk membuka majalah.</p>
<form method="post"><label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" required autofocus${pesan ? ' aria-describedby="g"' : ''}><button>Buka majalah</button>${pesan ? `<p class="g" id="g" role="alert">${pesan}</p>` : ''}</form>` : `<p class="s">${pesan}</p>`}</div></main></body></html>`,
    { status, headers: { ...TUTUP, 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function onRequest({ request, env, next }) {
  const sandi = (env.PASSWORD || '').trim(), url = new URL(request.url);
  // Belum diatur: tetap terkunci, jangan pernah terbuka.
  if (sandi.length < MIN) return halaman(503, `Web ini masih terkunci. Password belum diatur di Cloudflare, atau kurang dari ${MIN} karakter.`, false);

  if (!(await sudahMasuk(request, sandi))) {
    if (request.method === 'POST') {
      let isi = '';
      try { isi = String((await request.formData()).get('password') || '').trim(); } catch {}
      if (!sama(await tanda(sandi, 'cek|' + isi), await tanda(sandi, 'cek|' + sandi))) return halaman(401, 'Password salah. Coba lagi.');
      const habis = Date.now() + HARI * 864e5;
      return new Response(null, { status: 303, headers: { ...TUTUP, Location: url.origin + url.pathname,
        'Set-Cookie': `${KUKI}=${habis}.${await tanda(sandi, 'masuk|' + habis)}; Path=/; Max-Age=${HARI * 86400}; HttpOnly; Secure; SameSite=Lax` } });
    }
    if ((request.headers.get('Accept') || '').includes('text/html')) return halaman(401);
    return new Response('Perlu password', { status: 401, headers: TUTUP });
  }
  if (request.method === 'POST') return new Response(null, { status: 303, headers: { ...TUTUP, Location: url.origin + url.pathname } });

  // Cloudflare Pages tidak melayani permintaan sebagian (Range), padahal video di iPhone membutuhkannya.
  const range = request.method === 'GET' && request.headers.get('Range');
  let asal = request;
  if (range) { const h = new Headers(request.headers); for (const k of ['Range', 'If-Range', 'If-None-Match', 'If-Modified-Since']) h.delete(k); asal = new Request(request.url, { headers: h }); }
  const r = await next(asal), h = new Headers(r.headers);
  h.delete('Access-Control-Allow-Origin');
  h.set('X-Robots-Tag', 'noindex, nofollow');
  h.set('Cache-Control', (h.get('Content-Type') || '').includes('text/html') ? 'private, no-cache' : 'private, max-age=600');
  const m = range && r.status === 200 && range.match(/^bytes=(\d*)-(\d*)$/);
  if (m && (m[1] || m[2])) {
    const b = await r.arrayBuffer(), n = b.byteLength;
    const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    h.set('Accept-Ranges', 'bytes'); h.delete('Content-Length'); h.delete('Content-Encoding');
    if (a > z) { h.set('Content-Range', `bytes */${n}`); return new Response(null, { status: 416, headers: h }); }
    h.set('Content-Range', `bytes ${a}-${z}/${n}`);
    return new Response(b.slice(a, z + 1), { status: 206, headers: h });
  }
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
