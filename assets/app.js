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
  loadHist();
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
// Revisión rápida de cada foto en el dispositivo: oscura, quemada, movida o pequeña
function quality(img) {
  const S = 256, f = S / Math.max(img.naturalWidth, img.naturalHeight);
  const w = Math.max(8, Math.round(img.naturalWidth * f)), h = Math.max(8, Math.round(img.naturalHeight * f));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
  let sum = 0, clip = 0;
  for (let i = 0, j = 0; i < d.length; i += 4, j++) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; L[j] = l; sum += l; if (l > 250) clip++; }
  const mean = sum / (w * h);
  let m = 0, m2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let k = 1; k < w - 1; k++) { const i = y * w + k; const v = 4 * L[i] - L[i - 1] - L[i + 1] - L[i - w] - L[i + w]; m += v; m2 += v * v; n++; }
  const lap = m2 / n - (m / n) ** 2;
  const issues = [];
  if (mean < 75) issues.push('oscura: hazla junto a una ventana');
  else if (mean > 225 || clip / (w * h) > 0.25) issues.push('demasiada luz: evita el sol directo y el flash');
  if (lap < 40) issues.push('poco nítida: apoya el móvil y toca para enfocar');
  if (Math.min(img.naturalWidth, img.naturalHeight) < 600) issues.push('muy pequeña: usa la cámara, no una captura');
  return issues;
}
async function addFiles(list) {
  const fs = [...list].filter(f => f.type.startsWith('image/')).slice(0, MAX - photos.length);
  for (const f of fs) { try { const img = await loadImg(f); photos.push({ img, out: null, thumb: '', q: quality(img) }); } catch {} }
  if (!photos.length) return;
  if (cur < 0) cur = 0;
  $('stage').classList.add('on'); $('tools').hidden = false;
  render(); paintQ(); score();
}
function paintQ() {
  const w = $('qwarn'); w.textContent = '';
  photos.forEach((p, i) => p.q.length && w.insertAdjacentHTML('beforeend', `<span>Foto ${i + 1}${i === 0 ? ' (principal)' : ''}: ${p.q.join(', ')}.</span>`));
  if (photos.length && !w.childElementCount) w.innerHTML = '<span style="color:#1F9D55">Luz y nitidez correctas en todas las fotos.</span>';
}
$('first').onclick = () => { if (cur > 0) { photos.unshift(photos.splice(cur, 1)[0]); cur = 0; render(); paintQ(); } };
$('del').onclick = () => {
  if (cur < 0 || !photos.length) return;
  photos.splice(cur, 1); cur = Math.min(cur, photos.length - 1);
  if (!photos.length) { $('stage').classList.remove('on'); $('tools').hidden = true; $('thumbs').textContent = ''; $('count').textContent = '0 fotos'; }
  else render();
  paintQ(); score();
};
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
const FIELDS = ['fBrand', 'fType', 'fSize', 'fColor', 'fCond', 'fStyle', 'fMeasure', 'fIncl', 'fDefects', 'fDet', 'fCost', 'fRefs'];
const LIMIT = { vinted: 60, wallapop: 50, facebook: 60, vestiaire: 80, ebay: 80, milanuncios: 60 };
const OPEN = {
  vinted: 'https://www.vinted.es/items/new', wallapop: 'https://es.wallapop.com/app/catalog/upload',
  facebook: 'https://www.facebook.com/marketplace/create/item', vestiaire: 'https://es.vestiairecollective.com/',
  ebay: 'https://www.ebay.es/sl/sell', milanuncios: 'https://www.milanuncios.com/publicar-anuncios-gratis/'
};
const eur = n => (Math.round(n * 100) / 100).toLocaleString('es-ES') + ' €';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const val = id => $(id).value.trim();

function saveForm() { try { const s = {}; FIELDS.forEach(x => s[x] = $(x).value); localStorage.setItem('kickly-form', JSON.stringify(s)); } catch {} }
try { const s = JSON.parse(localStorage.getItem('kickly-form') || '{}'); FIELDS.forEach(f => { if (s[f]) $(f).value = s[f]; }); } catch {}
FIELDS.forEach(f => $(f).addEventListener('input', () => { saveForm(); score(); shots(); }));
$('plats').addEventListener('change', score);

// ---------- Fotos que venden, según el tipo de artículo ----------
const SHOTS = {
  ropa: ['Prenda entera, de frente y estirada (foto principal)', 'Espalda', 'Etiqueta de marca', 'Etiqueta de talla y composición', 'Detalle: logo, tejido, botones', 'Defectos de cerca', 'Cinta métrica de axila a axila (opcional)', 'Puesta, sin cara y con fondo liso (opcional)'],
  calzado: ['Par completo, lateral exterior (foto principal)', 'Lateral interior', 'Puntera y talón', 'Suela', 'Etiqueta interior con talla y código', 'Plantilla y vista desde arriba', 'Caja con su etiqueta, si la tienes', 'Desgaste o defectos de cerca'],
  bolso: ['Frente entero, relleno para que tenga forma (foto principal)', 'Trasera y base', 'Interior', 'Logo y herrajes de cerca', 'Etiqueta o número de serie', 'Con la mano al lado, para ver el tamaño', 'Esquinas y defectos de cerca'],
  electronica: ['Entero de frente (foto principal)', 'Encendido y funcionando', 'Trasera y laterales', 'Pantalla de ajustes con modelo y capacidad', 'Accesorios incluidos', 'Golpes o arañazos de cerca', 'Caja y ticket, si los tienes'],
  hogar: ['Entero, en un fondo despejado (foto principal)', 'En su sitio, para ver el tamaño', 'Detalles y materiales', 'Etiqueta o marca', 'Defectos de cerca', 'Desmontado, si se entrega así']
};
const CAT_NAME = { ropa: 'ropa', calzado: 'calzado', bolso: 'bolsos', electronica: 'electrónica', hogar: 'hogar' };
function category() {
  const t = (val('fType') + ' ' + val('fBrand')).toLowerCase();
  if (/zapatill|deportiv|sneaker|bota|zapato|sandalia|dunk|jordan|air force|yeezy/.test(t)) return 'calzado';
  if (/bolso|mochila|cartera|riñonera|monedero|maleta/.test(t)) return 'bolso';
  if (/iphone|m[oó]vil|consola|port[aá]til|tablet|ipad|auricular|c[aá]mara|ordenador|playstation|xbox|nintendo|televis|smartwatch|airpods/.test(t)) return 'electronica';
  if (/mueble|l[aá]mpara|mesa|silla|sof[aá]|estanter|espejo|cuadro|alfombra/.test(t)) return 'hogar';
  return 'ropa';
}
function shots() {
  const c = category();
  $('shotsCat').textContent = '· ' + CAT_NAME[c];
  $('shotList').innerHTML = SHOTS[c].map(x => `<li>${esc(x)}</li>`).join('');
}
shots();

// ---------- Nota del anuncio ----------
function score() {
  const c = category(), n = photos.length, bad = photos.filter(p => p.q?.length).length;
  const plats = document.querySelectorAll('#plats input:checked').length;
  const needsSize = c === 'ropa' || c === 'calzado', needsMeasure = c === 'ropa' || c === 'hogar' || c === 'bolso';
  const items = [
    [n >= 1, 10, n ? `${n} ${n === 1 ? 'foto' : 'fotos'} subidas` : 'Sube fotos: la IA las mira para escribir el anuncio'],
    [n >= 4, 12, n >= 4 ? 'Suficientes fotos para generar confianza' : `Sube al menos 4 fotos (tienes ${n})`],
    [n >= 1 && bad === 0, 10, n && !bad ? 'Luz y nitidez correctas' : n ? `${bad} ${bad === 1 ? 'foto necesita' : 'fotos necesitan'} mejor luz o enfoque` : 'Fotos con luz de día y bien enfocadas'],
    [!!val('fType'), 10, val('fType') ? 'Artículo indicado' : 'Escribe qué artículo es'],
    [!!val('fBrand'), 10, val('fBrand') ? 'Marca indicada' : 'Indica la marca (o escribe «sin marca»): es lo primero que se busca'],
    [!needsSize || !!val('fSize'), 8, needsSize && !val('fSize') ? 'Indica la talla: mucha gente filtra por talla' : 'Talla indicada'],
    [!!val('fColor'), 5, val('fColor') ? 'Color indicado' : 'Indica el color'],
    [!needsMeasure || !!val('fMeasure'), 10, needsMeasure && !val('fMeasure') ? 'Añade medidas: es la pregunta que más se repite' : 'Medidas indicadas'],
    [!!val('fDefects'), 10, val('fDefects') ? 'Estado y defectos explicados' : 'Di si tiene defectos (o escribe «ninguno»): evita devoluciones'],
    [plats >= 2, 5, plats >= 2 ? `Publicarás en ${plats} plataformas` : 'Publica en 2 plataformas o más para vender antes']
  ];
  if (result?.fotos?.n) items.push([result.fotos.nota >= 7, 10, result.fotos.nota >= 7 ? `La IA da a tus fotos un ${result.fotos.nota}/10` : `La IA da a tus fotos un ${result.fotos.nota}/10: mira la revisión de fotos`]);
  const tot = items.reduce((a, i) => a + i[1], 0), got = items.reduce((a, i) => a + (i[0] ? i[1] : 0), 0);
  const v = Math.round(got / tot * 100);
  $('scoreN').textContent = v;
  $('ring').style.setProperty('--v', v);
  $('ring').style.setProperty('--c', v >= 80 ? '#1F9D55' : v >= 50 ? '#F2B233' : '#FF5A36');
  $('scoreSub').textContent = v >= 80 ? 'Muy bien: listo para vender.' : v >= 50 ? 'Bien, pero puedes subirla con lo que falta.' : 'Le falta información: los anuncios incompletos venden menos.';
  const todo = items.filter(i => !i[0]), done = items.filter(i => i[0]);
  $('checks').innerHTML = [...todo.map(i => `<li class="no">${esc(i[2])}</li>`), ...done.slice(0, Math.max(0, 6 - todo.length)).map(i => `<li class="ok">${esc(i[2])}</li>`)].join('');
}

// ---------- Generar ----------
async function smallB64(c) {
  const t = document.createElement('canvas'), f = 768 / Math.max(c.width, c.height);
  t.width = Math.round(c.width * f); t.height = Math.round(c.height * f); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL('image/jpeg', 0.8).split(',')[1];
}
// Para que la IA juzgue la foto real, se envía la original (sin retoques), reducida.
function origCanvas(img) { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); return c; }

let result = null, tab = null, busy = false, resultId = null;
$('gen').addEventListener('click', async () => {
  if (busy) return;
  const platforms = [...document.querySelectorAll('#plats input:checked')].map(i => i.value);
  if (!val('fType')) { msg('aiMsg', 'Escribe qué artículo es.', true); $('fType').focus(); return; }
  if (!platforms.length) { msg('aiMsg', 'Elige al menos una plataforma.', true); return; }
  busy = true; const g = $('gen'); g.disabled = true; g.innerHTML = '<span class="spin"></span> Escribiendo tu anuncio…'; msg('aiMsg', '');
  try {
    const images = await Promise.all(photos.slice(0, 5).map(p => smallB64(origCanvas(p.img))));
    const body = { platforms, style: $('fStyle').value, images,
      fields: { brand: val('fBrand'), type: val('fType'), size: val('fSize'), color: val('fColor'), cond: $('fCond').value,
        measure: val('fMeasure'), incl: val('fIncl'), defects: val('fDefects'), det: val('fDet'), cost: $('fCost').value, refs: val('fRefs') } };
    const r = await api('/api/generate', { method: 'POST', body: JSON.stringify(body) });
    me = { ...me, usage: r.usage }; paintMe();
    result = r; resultId = r.id; tab = platforms[0];
    paintResult(); score(); loadHist();
    msg('aiMsg', 'Listo. Revisa y edita el texto antes de publicarlo.');
    $('out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    msg('aiMsg', e.message, true);
    if (e.data?.upgrade) $('plans').scrollIntoView({ behavior: 'smooth' });
  }
  busy = false; g.disabled = false; g.textContent = 'Generar anuncio';
});

function counters() {
  const lim = LIMIT[tab], tl = $('oTitle').value.length, dl = $('oDesc').value.length;
  $('cTitle').textContent = `${tl}${lim ? ' / ' + lim : ''} caracteres`;
  $('cTitle').classList.toggle('over', !!lim && tl > lim);
  $('cDesc').textContent = `${dl} caracteres`;
}
function paintResult() {
  const t = $('tabs'); t.textContent = '';
  Object.keys(result.anuncios).forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = PNAMES[p];
    b.className = p === tab ? 'on' : ''; b.setAttribute('aria-selected', p === tab); b.onclick = () => { tab = p; paintResult(); }; t.appendChild(b); });
  const a = result.anuncios[tab];
  $('oTitle').value = a.titulo; $('oDesc').value = a.descripcion; counters();
  $('openPlat').href = OPEN[tab]; $('openPlat').textContent = 'Copiar título y abrir ' + PNAMES[tab];
  const pr = result.precio;
  $('pPub').textContent = pr.publicar + ' €'; $('pObj').textContent = pr.objetivo + ' €'; $('pMin').textContent = pr.minimo + ' €';
  $('pWhy').textContent = `Publícalo a ${pr.publicar} €. Te ofertarán a la baja y cerraréis cerca de ${pr.objetivo} €: el comprador siente que ahorra ${pr.publicar - pr.objetivo} € y tú cobras lo que ya tenías pensado. No bajes de ${pr.minimo} €.`;
  const src = [];
  if (pr.comparables) src.push(`Basado en ${pr.comparables.n} ventas reales en Kickly (${pr.comparables.query}): normalmente entre ${pr.comparables.min} y ${pr.comparables.max} €, mediana ${pr.comparables.mediana} €.`);
  if (pr.refs) src.push(`Tus referencias: mediana ${pr.refs.mediana} € (${pr.refs.n} precios).`);
  if (!src.length) src.push('Precio estimado por la IA. Para afinarlo, escribe en «Precios que has visto» lo que se ha pagado por artículos iguales.');
  $('pWhy').textContent += ' ' + src.join(' ');
  const cost = +pr.coste || 0;
  $('profitBox').hidden = !cost;
  if (cost) $('oProfit').innerHTML = `Te costó ${eur(cost)}. Si cierras en <b>${eur(pr.objetivo)}</b> ganas <b>${eur(pr.objetivo - cost)}</b>. En tu mínimo (${eur(pr.minimo)}), ${pr.minimo - cost >= 0 ? 'ganas ' + eur(pr.minimo - cost) : '<b style="color:#C4321A">pierdes ' + eur(cost - pr.minimo) + '</b>: sube el mínimo'}. Las comisiones y el envío pueden variar según la plataforma.`;
  const k = $('oKeys'); k.textContent = ''; k.className = 'chips';
  result.palabras_clave.forEach(w => { const s = document.createElement('span'); s.textContent = w; k.appendChild(s); });
  $('oTip').textContent = result.consejo;
  const f = result.fotos || { bien: [], mejorar: [], faltan: [] };
  $('fotoNota').textContent = f.n ? `· ${f.nota}/10` : '';
  const ul = (cls, arr) => arr.map(x => `<li class="${cls}">${esc(x)}</li>`).join('');
  $('oFotos').innerHTML = `<ul class="checks">${ul('ok', f.bien)}${ul('no', f.mejorar)}${f.faltan.length ? ul('no', f.faltan.map(x => 'Falta: ' + x)) : ''}</ul>` +
    ('vinted' in result.anuncios ? '<p class="mut" style="font-size:13px;margin-top:10px">Para Vinted, sube tus fotos originales: sus normas no permiten fotos editadas.</p>' : '');
  const d = result.detectado || {}, dk = Object.entries(d).filter(([, v]) => v);
  $('detBox').hidden = !dk.length;
  $('oDet').innerHTML = dk.map(([k2, v]) => `<b>${k2[0].toUpperCase() + k2.slice(1)}:</b> ${esc(v)}`).join(' · ');
  $('out').classList.add('on');
}
$('useDet').onclick = () => {
  const d = result?.detectado || {}, map = { marca: 'fBrand', talla: 'fSize', color: 'fColor' };
  let n = 0;
  for (const [k2, id] of Object.entries(map)) if (d[k2] && !val(id)) { $(id).value = d[k2]; n++; }
  if (d.material && !val('fDet').toLowerCase().includes(d.material.toLowerCase())) { $('fDet').value = (val('fDet') ? val('fDet') + ' ' : '') + 'Material: ' + d.material + '.'; n++; }
  saveForm(); score();
  $('useDet').textContent = n ? 'Añadido' : 'Ya estaba'; setTimeout(() => $('useDet').textContent = 'Usar', 1600);
};

// Edición del texto: se guarda en tu historial
let saveT = 0;
function onEdit() {
  if (!result) return;
  result.anuncios[tab] = { titulo: $('oTitle').value, descripcion: $('oDesc').value };
  counters();
  if (!resultId) return;
  clearTimeout(saveT); $('saveMsg').textContent = 'Guardando…';
  saveT = setTimeout(async () => {
    try { await api('/api/history', { method: 'POST', body: JSON.stringify({ id: resultId, action: 'edit', platform: tab, ...result.anuncios[tab] }) }); $('saveMsg').textContent = 'Cambios guardados'; }
    catch { $('saveMsg').textContent = 'No se pudo guardar el cambio'; }
  }, 900);
}
$('oTitle').addEventListener('input', onEdit);
$('oDesc').addEventListener('input', onEdit);

async function copy(text, btn, label) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copiado'; } catch { btn.textContent = 'Selecciónalo a mano'; }
  setTimeout(() => btn.textContent = label, 1600);
}
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copy($(b.dataset.copy).value, b, 'Copiar')));
$('copyAll').onclick = () => copy(`${$('oTitle').value}\n\n${$('oDesc').value}\n\nPrecio: ${result.precio.publicar} €`, $('copyAll'), 'Copiar todo');
$('openPlat').addEventListener('click', () => { navigator.clipboard?.writeText($('oTitle').value).catch(() => {}); });

// ---------- Historial y control de ventas ----------
let hist = [];
async function loadHist() {
  let r;
  try { r = await api('/api/history'); } catch { return; }
  hist = r.items || [];
  $('histCount').textContent = hist.length ? `${hist.length} ${hist.length === 1 ? 'anuncio' : 'anuncios'}` : '';
  const s = r.summary;
  if (s) {
    $('sum').innerHTML = `<div><b>${s.sales}</b><span>Ventas en ${s.year}</span></div><div><b>${eur(s.income)}</b><span>Ingresos en ${s.year}</span></div><div><b>${eur(s.profit)}</b><span>Ganancia (con lo que te costó)</span></div>`;
    $('dac7').innerHTML = `Hacienda: cada plataforma informa si llegas a 30 ventas o pasas de 2.000 € en un año. Aquí llevas ${s.sales} ventas y ${eur(s.income)} entre todas. <a href="/guias/hacienda-vinted-wallapop" target="_blank" rel="noopener">Qué significa</a>` +
      `<span class="bar" title="Ventas"><i style="width:${Math.min(100, s.sales / 30 * 100)}%"></i></span><span class="bar" title="Euros"><i style="width:${Math.min(100, s.income / 2000 * 100)}%"></i></span>`;
  }
  const box = $('hist');
  if (!hist.length) { box.innerHTML = '<p class="mut">Aún no has creado ningún anuncio.</p>'; return; }
  box.innerHTML = hist.map(h => {
    const d = new Date(h.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    const price = h.sold ? `Vendido por ${eur(+h.sold_price || 0)}` : h.precio ? `Publícalo a ${h.precio.publicar} €` : '';
    return `<div class="item${h.sold ? ' sold' : ''}" data-id="${h.id}"><div><p class="t">${esc(h.title || 'Anuncio')}</p><p class="m">${d} · ${h.platforms.map(p => PNAMES[p]).join(', ')}${price ? ' · ' + price : ''}</p></div>
<div class="b">${h.sold ? '<button class="copy" data-a="unsold">Desmarcar</button>' : '<button class="copy" data-a="sold">Vendido</button>'}<button class="copy" data-a="open">Abrir</button><button class="copy" data-a="hide" aria-label="Quitar del historial">Quitar</button></div></div>`;
  }).join('');
}
$('hist').addEventListener('click', async e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const row = b.closest('.item'), id = +row.dataset.id, h = hist.find(x => x.id === id), a = b.dataset.a;
  if (a === 'open') {
    try {
      const r = await api('/api/history?id=' + id);
      result = r.result; resultId = id; tab = Object.keys(result.anuncios)[0];
      paintResult(); score(); $('out').scrollIntoView({ behavior: 'smooth', block: 'start' });
      msg('aiMsg', 'Anuncio recuperado de tu historial.');
    } catch (err) { msg('aiMsg', err.message, true); }
    return;
  }
  if (a === 'sold') {
    const sug = h?.precio?.objetivo || '';
    row.querySelector('.b').innerHTML = `<label class="m" style="display:flex;gap:6px;align-items:center">¿Por cuánto se vendió? <input type="number" min="0" step="0.5" value="${sug}" style="width:90px;padding:6px 8px;border:1.5px solid var(--line);border-radius:10px;font:15px Geist,sans-serif;background:var(--card);color:var(--ink)"></label><button class="copy" data-a="soldok">Guardar</button>`;
    row.querySelector('input').focus();
    return;
  }
  const body = a === 'soldok' ? { id, action: 'sold', price: row.querySelector('input').value } : { id, action: a };
  try { await api('/api/history', { method: 'POST', body: JSON.stringify(body) }); loadHist(); }
  catch (err) { msg('aiMsg', err.message, true); }
});
score();

init();
