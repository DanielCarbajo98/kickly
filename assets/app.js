// Kickly · lógica de la app (/app)
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm';

const $ = id => document.getElementById(id);
const views = ['vLoading', 'vLogin', 'vApp'];
const show = v => views.forEach(x => $(x).classList.toggle('on', x === v));
const params = new URLSearchParams(location.search);
const PNAMES = { vinted: 'Vinted', wallapop: 'Wallapop', facebook: 'Facebook Marketplace', vestiaire: 'Vestiaire Collective', ebay: 'eBay', milanuncios: 'Milanuncios' };
const PLAN_NAMES = { free: 'Gratis', pro: 'Pro', reseller: 'Reseller' };
let sb = null, session = null, me = null, period = 'monthly';

function msg(id, text, err = false) { const m = $(id); m.textContent = text; m.classList.toggle('err', err); }

async function api(path, opts = {}) {
  const r = await fetch(path, {
    ...opts,
    headers: { 'content-type': 'application/json', ...(session ? { authorization: 'Bearer ' + session.access_token } : {}) }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Error inesperado'), { status: r.status, data });
  return data;
}

// ---------- Sesión ----------
async function init() {
  show('vLoading');
  let cfg;
  try { cfg = await (await fetch('/api/config')).json(); } catch { cfg = {}; }
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) { show('vLogin'); msg('loginMsg', 'Kickly se está poniendo en marcha. Vuelve en un rato.', true); $('loginBtn').disabled = true; return; }
  sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
  const { data } = await sb.auth.getSession();
  session = data.session;
  sb.auth.onAuthStateChange((_e, s) => { const was = !!session; session = s; if (!!s !== was) route(); });
  route();
}

async function route() {
  if (!session) { $('bar').hidden = true; show('vLogin'); return; }
  $('bar').hidden = false; show('vApp');
  await loadMe();
  if (params.get('pago') === 'ok') { msg('topMsg', 'Pago recibido. Tu plan se activa en unos segundos.'); setTimeout(loadMe, 4000); setTimeout(loadMe, 10000); }
  if (params.get('pago') === 'cancelado') msg('topMsg', 'Pago cancelado. No se ha cobrado nada.');
  const want = params.get('plan');
  if (want === 'zero-club') { $('code').focus(); $('plans').scrollIntoView({ behavior: 'smooth' }); }
  else if (want === 'pro' || want === 'reseller') $('plans').scrollIntoView({ behavior: 'smooth' });
  if (params.has('plan') || params.has('pago')) history.replaceState(null, '', '/app');
}

$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('email').value.trim();
  if (!email) return;
  $('loginBtn').disabled = true; msg('loginMsg', 'Enviando…');
  const q = params.get('plan') ? '?plan=' + encodeURIComponent(params.get('plan')) : '';
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/app' + q } });
  $('loginBtn').disabled = false;
  if (error) msg('loginMsg', 'No se pudo enviar el enlace. Revisa el email e inténtalo de nuevo.', true);
  else msg('loginMsg', 'Listo. Revisa tu bandeja de entrada (y la de spam) y pulsa el enlace para entrar.');
});
$('logout').addEventListener('click', async () => { await sb.auth.signOut(); session = null; route(); });

// ---------- Cuenta y planes ----------
async function loadMe() {
  try { me = await api('/api/me'); } catch (e) { msg('topMsg', e.message, true); return; }
  paintMe();
}
function paintMe() {
  const pn = PLAN_NAMES[me.plan] + (me.lifetime ? ' · de por vida' : '');
  $('planBadge').textContent = pn;
  $('planBadge').classList.toggle('pro', me.plan !== 'free');
  const u = me.usage;
  $('leftTxt').textContent = u.remaining === 1 ? 'Te queda 1 anuncio' : `Te quedan ${u.remaining} anuncios`;
  $('planTxt').textContent = me.plan === 'free'
    ? (u.remaining > 0 ? 'Plan gratis: tienes 1 anuncio completo para probar.' : 'Ya has usado tu anuncio gratis. Elige un plan para seguir.')
    : `Plan ${pn}: ${u.used} de ${u.max} anuncios usados en los últimos ${u.window} días.` + (me.renews ? ` Se renueva el ${new Date(me.renews).toLocaleDateString('es-ES')}.` : '');
  $('manage').hidden = !me.paid;
  $('goPlans').hidden = me.plan === 'reseller';
}
$('goPlans').addEventListener('click', () => $('plans').scrollIntoView({ behavior: 'smooth' }));
document.querySelectorAll('.toggle button').forEach(b => b.addEventListener('click', () => {
  period = b.dataset.per;
  document.querySelectorAll('.toggle button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.plans2 b').forEach(el => { el.textContent = period === 'yearly' ? el.dataset.y : el.dataset.m; });
}));
document.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', async () => {
  b.disabled = true; msg('planMsg', 'Abriendo el pago…');
  try { const { url } = await api('/api/checkout', { method: 'POST', body: JSON.stringify({ plan: b.dataset.buy, period }) }); location.href = url; }
  catch (e) { msg('planMsg', e.message, true); b.disabled = false; }
}));
$('manage').addEventListener('click', async () => {
  try { const { url } = await api('/api/portal', { method: 'POST' }); location.href = url; }
  catch (e) { msg('planMsg', e.message, true); }
});
$('redeem').addEventListener('submit', async e => {
  e.preventDefault();
  try { const r = await api('/api/redeem', { method: 'POST', body: JSON.stringify({ code: $('code').value }) }); msg('planMsg', r.message); $('code').value = ''; loadMe(); }
  catch (err) { msg('planMsg', err.message, true); }
});

// ---------- Fotos (todo en el dispositivo del usuario) ----------
const MAX = 8, OUT_W = 1200, OUT_H = 1600;
const DEF = { mode: 'crop', b: 0, c: 8, w: 0, n: 35, bg: '#FFFFFF' };
let photos = [], cur = -1, before = false, set = { ...DEF };

const drop = $('drop'), file = $('file');
drop.addEventListener('click', () => file.click());
drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
file.addEventListener('change', () => { addFiles(file.files); file.value = ''; });
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('on'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('on'); }));
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));

const loadImg = f => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(f); });
async function addFiles(list) {
  const fs = [...list].filter(f => f.type.startsWith('image/')).slice(0, MAX - photos.length);
  for (const f of fs) { try { photos.push({ img: await loadImg(f), out: null, thumb: '' }); } catch {} }
  if (!photos.length) return;
  if (cur < 0) cur = 0;
  $('stage').classList.add('on'); $('tools').hidden = false;
  render();
}
function levels(d) {
  const h = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
  for (let i = 0; i < d.length; i += 16) { h[0][d[i]]++; h[1][d[i + 1]]++; h[2][d[i + 2]]++; }
  const tot = Math.ceil(d.length / 16);
  return h.map(c => { let lo = 0, hi = 255, a = 0;
    for (let v = 0; v < 256; v++) { a += c[v]; if (a > tot * 0.01) { lo = v; break; } }
    a = 0; for (let v = 255; v >= 0; v--) { a += c[v]; if (a > tot * 0.01) { hi = v; break; } }
    return [lo, Math.max(hi, lo + 30)]; });
}
function processImg(img, st) {
  const sc = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
  const src = document.createElement('canvas'); src.width = w; src.height = h;
  const sx = src.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0, w, h);
  const id = sx.getImageData(0, 0, w, h), d = id.data, lv = levels(d);
  const lut = [0, 1, 2].map(ch => { const t = new Uint8ClampedArray(256), [lo, hi] = lv[ch], cf = (100 + st.c) / 100;
    const warm = ch === 0 ? st.w * 0.6 : ch === 2 ? -st.w * 0.6 : 0;
    for (let v = 0; v < 256; v++) { let x = v + ((v - lo) * 255 / (hi - lo) - v) * 0.85; x = (x + st.b * 1.6 + warm - 128) * cf + 128; t[v] = x; }
    return t; });
  for (let i = 0; i < d.length; i += 4) {
    const r = lut[0][d[i]], g = lut[1][d[i + 1]], b = lut[2][d[i + 2]], l = 0.299 * r + 0.587 * g + 0.114 * b;
    d[i] = l + (r - l) * 1.06; d[i + 1] = l + (g - l) * 1.06; d[i + 2] = l + (b - l) * 1.06;
  }
  if (st.n > 0) { const o = new Uint8ClampedArray(d), a = st.n / 100 * 0.9;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const p = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) { const v = o[p + c] * 5 - o[p - 4 + c] - o[p + 4 + c] - o[p - w * 4 + c] - o[p + w * 4 + c]; d[p + c] = o[p + c] + (v - o[p + c]) * a; } } }
  sx.putImageData(id, 0, 0);
  const out = document.createElement('canvas'); out.width = OUT_W; out.height = OUT_H;
  const ox = out.getContext('2d'); ox.imageSmoothingQuality = 'high';
  if (st.mode === 'crop') { const r = OUT_W / OUT_H; let cw = w, ch = Math.round(w / r); if (ch > h) { ch = h; cw = Math.round(h * r); }
    ox.drawImage(src, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, OUT_W, OUT_H); }
  else { ox.fillStyle = st.bg; ox.fillRect(0, 0, OUT_W, OUT_H); const m = 90, f = Math.min((OUT_W - 2 * m) / w, (OUT_H - 2 * m) / h);
    ox.shadowColor = 'rgba(0,0,0,.18)'; ox.shadowBlur = 40; ox.shadowOffsetY = 18; ox.drawImage(src, (OUT_W - w * f) / 2, (OUT_H - h * f) / 2, w * f, h * f); }
  return out;
}
let raf = 0;
function render() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    photos.forEach(p => { p.out = processImg(p.img, set); p.thumb = p.out.toDataURL('image/jpeg', 0.6); });
    const t = $('thumbs'); t.textContent = '';
    photos.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = i === cur ? 'sel' : ''; b.setAttribute('aria-label', 'Foto ' + (i + 1));
      const im = document.createElement('img'); im.src = p.thumb; im.alt = ''; b.appendChild(im); b.onclick = () => { cur = i; render(); }; t.appendChild(b); });
    draw(); $('count').textContent = photos.length + (photos.length === 1 ? ' foto' : ' fotos');
  });
}
function draw() {
  const p = photos[cur]; if (!p) return; const v = $('view'); v.width = OUT_W; v.height = OUT_H; const x = v.getContext('2d');
  if (before) { x.fillStyle = '#EEE'; x.fillRect(0, 0, OUT_W, OUT_H); const f = Math.min(OUT_W / p.img.naturalWidth, OUT_H / p.img.naturalHeight);
    x.drawImage(p.img, (OUT_W - p.img.naturalWidth * f) / 2, (OUT_H - p.img.naturalHeight * f) / 2, p.img.naturalWidth * f, p.img.naturalHeight * f); }
  else x.drawImage(p.out, 0, 0);
  $('tag').textContent = before ? 'Original' : 'Mejorada';
}
const SL = { sB: 'b', sC: 'c', sW: 'w', sN: 'n' }, LB = { sB: 'vB', sC: 'vC', sW: 'vW', sN: 'vN' };
function syncUI() {
  for (const [id, k] of Object.entries(SL)) { $(id).value = set[k]; $(LB[id]).textContent = set[k]; }
  $('mode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === set.mode));
  $('bg').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === set.bg));
}
for (const [id, k] of Object.entries(SL)) $(id).addEventListener('input', e => { set[k] = +e.target.value; $(LB[id]).textContent = set[k]; render(); });
$('mode').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set.mode = b.dataset.m; syncUI(); render(); } });
$('bg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set.bg = b.dataset.c; set.mode = 'frame'; syncUI(); render(); } });
$('reset').addEventListener('click', () => { set = { ...DEF }; syncUI(); render(); });
$('bAfter').onclick = () => { before = false; $('bAfter').classList.add('on'); $('bBefore').classList.remove('on'); draw(); };
$('bBefore').onclick = () => { before = true; $('bBefore').classList.add('on'); $('bAfter').classList.remove('on'); draw(); };
syncUI();

const toBlob = (c, q = 0.92) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
async function save(i) {
  const b = await toBlob(photos[i].out), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'kickly-' + String(i + 1).padStart(2, '0') + '.jpg';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
$('dlOne').onclick = () => photos[cur] && save(cur);
$('dlAll').onclick = async () => { for (let i = 0; i < photos.length; i++) { await save(i); await new Promise(r => setTimeout(r, 300)); } };

// ---------- Anuncio con IA ----------
const FIELDS = ['fBrand', 'fType', 'fSize', 'fColor', 'fCond', 'fStyle', 'fDet'];
try { const s = JSON.parse(localStorage.getItem('kickly-form') || '{}'); FIELDS.forEach(f => { if (s[f]) $(f).value = s[f]; }); } catch {}
FIELDS.forEach(f => $(f).addEventListener('input', () => { try { const s = {}; FIELDS.forEach(x => s[x] = $(x).value); localStorage.setItem('kickly-form', JSON.stringify(s)); } catch {} }));

async function smallB64(c) {
  const t = document.createElement('canvas'), f = 768 / Math.max(c.width, c.height);
  t.width = Math.round(c.width * f); t.height = Math.round(c.height * f); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL('image/jpeg', 0.82).split(',')[1];
}
let result = null, tab = null, busy = false;
$('gen').addEventListener('click', async () => {
  if (busy) return;
  const platforms = [...document.querySelectorAll('#plats input:checked')].map(i => i.value);
  if (!$('fType').value.trim()) { msg('aiMsg', 'Escribe qué artículo es.', true); $('fType').focus(); return; }
  if (!platforms.length) { msg('aiMsg', 'Elige al menos una plataforma.', true); return; }
  busy = true; const g = $('gen'); g.disabled = true; g.innerHTML = '<span class="spin"></span> Escribiendo tu anuncio…'; msg('aiMsg', '');
  try {
    const images = await Promise.all(photos.slice(0, 3).map(p => smallB64(p.out)));
    const body = { platforms, style: $('fStyle').value, images,
      fields: { brand: $('fBrand').value, type: $('fType').value, size: $('fSize').value, color: $('fColor').value, cond: $('fCond').value, det: $('fDet').value } };
    result = await api('/api/generate', { method: 'POST', body: JSON.stringify(body) });
    me = { ...me, usage: result.usage }; paintMe();
    tab = platforms[0]; paintResult(); msg('aiMsg', 'Listo. Revisa el texto antes de publicarlo.');
  } catch (e) {
    msg('aiMsg', e.message, true);
    if (e.data?.upgrade) $('plans').scrollIntoView({ behavior: 'smooth' });
  }
  busy = false; g.disabled = false; g.textContent = 'Generar anuncio';
});
function paintResult() {
  const t = $('tabs'); t.textContent = '';
  Object.keys(result.anuncios).forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = PNAMES[p];
    b.className = p === tab ? 'on' : ''; b.setAttribute('aria-selected', p === tab); b.onclick = () => { tab = p; paintResult(); }; t.appendChild(b); });
  const a = result.anuncios[tab];
  $('oTitle').textContent = a.titulo; $('oDesc').textContent = a.descripcion;
  const pr = result.precio;
  $('pPub').textContent = pr.publicar + ' €'; $('pObj').textContent = pr.objetivo + ' €'; $('pMin').textContent = pr.minimo + ' €';
  $('pWhy').textContent = `Publícalo a ${pr.publicar} €. Te ofertarán a la baja y cerraréis cerca de ${pr.objetivo} €: el comprador siente que ahorra ${pr.publicar - pr.objetivo} € y tú cobras lo que ya tenías pensado. No bajes de ${pr.minimo} €.`;
  const k = $('oKeys'); k.textContent = ''; k.className = 'chips';
  result.palabras_clave.forEach(w => { const s = document.createElement('span'); s.textContent = w; k.appendChild(s); });
  $('oTip').textContent = result.consejo;
  $('out').classList.add('on');
}
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = 'Copiado'; } catch { b.textContent = 'Selecciónalo a mano'; }
  setTimeout(() => b.textContent = 'Copiar', 1600);
}));

init();
