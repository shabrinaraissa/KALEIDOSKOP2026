// Penjaga password untuk Cloudflare Pages. Berjalan sebelum SEMUA file (halaman, gambar, video, font).
// Password tidak disimpan di sini: isi di Cloudflare, Settings > Variables and Secrets, nama PASSWORD.
// Huruf besar dan kecil dianggap sama.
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
  return new Response(`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0B1B3B"><title>Kaleidoskop DMR 2026</title><style>
@font-face{font-family:"Bricolage Grotesque";src:url(/fonts/bg.woff2);font-weight:200 800;font-stretch:75% 100%;font-display:swap}
@font-face{font-family:"Instrument Sans";src:url(/fonts/is.woff2);font-weight:400 700;font-stretch:75% 100%;font-display:swap}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;min-height:100dvh;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(440px,1fr);background:#0B1B3B;color:#fff;font:16px/1.5 "Instrument Sans",system-ui,sans-serif}
.g{position:relative;overflow:hidden;background:#F1F4F9}
.k{--u:max(82vw,142vh);position:absolute;left:50%;top:50%;width:var(--u);height:var(--u);margin:calc(var(--u)/-2) 0 0 calc(var(--u)/-2)}
.k img{position:absolute;inset:0;width:100%;height:100%}
.k0{clip-path:circle(6.7%);animation:w 7s ease-in-out infinite}.k1{clip-path:circle(17.65%);animation:s 60s linear infinite reverse}.k2{clip-path:circle(29.5%)}.k2,.k3{animation:s 110s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}@keyframes w{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(20deg)}}
main{display:flex;flex-direction:column;justify-content:center;padding:48px clamp(32px,5vw,88px)}
.a{font-weight:600;font-size:15px}
h1{font:800 clamp(72px,8.6vw,136px)/.95 "Bricolage Grotesque",system-ui,sans-serif;font-stretch:75%;letter-spacing:-.018em;margin:14px 0 14px -.05em}
.s{font:italic 600 clamp(20px,1.9vw,29px)/1.15 "Bricolage Grotesque",system-ui,sans-serif;font-stretch:75%;color:#FFB81C}
form{margin-top:clamp(36px,6vh,64px);max-width:440px}label{display:block;font-weight:600;margin-bottom:10px}
.b{display:flex;gap:10px}
input{flex:1;min-width:0;height:56px;font:inherit;font-size:18px;padding:0 18px;border:0;border-radius:12px;background:#fff;color:#0B1B3B}
button{height:56px;font:inherit;font-weight:700;padding:0 26px;border:0;border-radius:12px;background:#FFB81C;color:#0B1B3B;cursor:pointer;white-space:nowrap}button:hover{background:#FFC94D}
input:focus-visible,button:focus-visible{outline:3px solid #9CC5F5;outline-offset:3px}
.e{margin-top:14px;color:#FFB3A6;font-weight:600}.t{margin-top:44px;max-width:440px}
@media(max-width:820px),(max-aspect-ratio:1/1){body{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(200px,44vh) auto}.k{--u:max(150vw,66vh)}main{justify-content:flex-start;padding:28px 24px 40px}h1{font-size:clamp(66px,21.5vw,150px);margin-top:10px}.s{font-size:clamp(19px,5.4vw,34px)}form,.t{margin-top:32px;max-width:none}}
</style></head><body><div class="g" aria-hidden="true"><div class="k"><img class="k3" src="/img/kal.jpg" alt=""><img class="k2" src="/img/kal.jpg" alt=""><img class="k1" src="/img/kal.jpg" alt=""><img class="k0" src="/img/kal.jpg" alt=""></div></div><main><p class="a">Departemen Manajemen Risiko, Bank Indonesia</p><h1>Kaleidoskop</h1><p class="s">Navigating Risk, Strengthening Resilience</p>${form ? `
<form method="post"><label for="p">Masukkan password untuk membuka majalah</label><div class="b"><input id="p" name="password" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" required oninvalid="this.setCustomValidity('Isi password dulu, ya.')" oninput="this.setCustomValidity('')"${pesan ? ' aria-describedby="e" autofocus' : ''}><button>Buka</button></div>${pesan ? `<p class="e" id="e" role="alert">${pesan}</p>` : ''}</form>` : `<p class="t">${pesan}</p>`}</main></body></html>`,
    { status, headers: { ...TUTUP, 'Content-Type': 'text/html; charset=utf-8' } });
}

// Dipakai halaman masuk, jadi boleh dibuka tanpa password: gambar sampul dan dua font saja.
const UMUM = ['/img/kal.jpg', '/fonts/bg.woff2', '/fonts/is.woff2'];

export async function onRequest({ request, env, next }) {
  const sandi = (env.PASSWORD || '').trim().toLowerCase(), url = new URL(request.url);
  if (request.method === 'GET' && UMUM.includes(url.pathname)) return next(request);
  // Belum diatur: tetap terkunci, jangan pernah terbuka.
  if (sandi.length < MIN) return halaman(503, `Web ini masih terkunci. Password belum diatur di Cloudflare, atau kurang dari ${MIN} karakter.`, false);

  if (!(await sudahMasuk(request, sandi))) {
    if (request.method === 'POST') {
      let isi = '';
      try { isi = String((await request.formData()).get('password') || '').trim().toLowerCase(); } catch {}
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
