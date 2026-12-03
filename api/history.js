// Historial de anuncios y control de ventas de cada usuario.
// GET /api/history            → lista (sin el texto completo) y resumen del año
// GET /api/history?id=123     → un anuncio completo
// POST /api/history {id, action: 'sold'|'unsold'|'hide'|'edit', price?, platform?, titulo?, descripcion?}
import { admin, getUser, json } from './_lib.js';

async function auth(request) {
  try {
    const db = admin();
    const user = await getUser(request, db);
    return { db, user };
  } catch (e) {
    console.error(e);
    return { error: json({ error: 'El servicio no está configurado todavía.' }, 500) };
  }
}

export async function GET(request) {
  const { db, user, error } = await auth(request);
  if (error) return error;
  if (!user) return json({ error: 'Inicia sesión.' }, 401);
  const id = new URL(request.url).searchParams.get('id');

  if (id) {
    const { data } = await db.from('generations').select('id, created_at, title, item, result, sold, sold_price')
      .eq('user_id', user.id).eq('id', id).maybeSingle();
    if (!data || !data.result) return json({ error: 'No encontramos ese anuncio.' }, 404);
    return json(data);
  }

  const { data, error: e } = await db.from('generations')
    .select('id, created_at, title, platforms, item, result->precio, sold, sold_price, sold_at')
    .eq('user_id', user.id).eq('hidden', false).not('result', 'is', null)
    .order('created_at', { ascending: false }).limit(100);
  if (e) { console.error(e); return json({ items: [], summary: null }); }

  const year = new Date().getFullYear();
  const { data: soldRows } = await db.from('generations').select('sold_price, sold_at, item')
    .eq('user_id', user.id).eq('sold', true).gte('sold_at', `${year}-01-01`);
  const rows = soldRows || [];
  const income = rows.reduce((a, r) => a + (+r.sold_price || 0), 0);
  const cost = rows.reduce((a, r) => a + (+r.item?.coste || 0), 0);
  const items = (data || []).map(r => ({
    id: r.id, created_at: r.created_at, title: r.title, platforms: r.platforms,
    precio: r.precio || null, coste: r.item?.coste || null, sold: r.sold, sold_price: r.sold_price, sold_at: r.sold_at
  }));
  return json({ items, summary: { year, sales: rows.length, income: Math.round(income * 100) / 100, profit: Math.round((income - cost) * 100) / 100 } });
}

export async function POST(request) {
  const { db, user, error } = await auth(request);
  if (error) return error;
  if (!user) return json({ error: 'Inicia sesión.' }, 401);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Petición no válida.' }, 400); }
  const id = +b.id;
  if (!id) return json({ error: 'Falta el anuncio.' }, 400);
  const own = await db.from('generations').select('id, result').eq('user_id', user.id).eq('id', id).maybeSingle();
  if (!own.data) return json({ error: 'No encontramos ese anuncio.' }, 404);

  let patch;
  if (b.action === 'sold') {
    const price = Math.max(0, Math.min(100000, +b.price || 0));
    patch = { sold: true, sold_price: price || null, sold_at: new Date().toISOString() };
  } else if (b.action === 'unsold') {
    patch = { sold: false, sold_price: null, sold_at: null };
  } else if (b.action === 'hide') {
    patch = { hidden: true };
  } else if (b.action === 'edit') {
    const r = own.data.result || {};
    const p = String(b.platform || '');
    if (!r.anuncios?.[p]) return json({ error: 'Plataforma no válida.' }, 400);
    const t = s => String(s ?? '').replace(/\r/g, '');
    r.anuncios[p] = { titulo: t(b.titulo).slice(0, 120), descripcion: t(b.descripcion).slice(0, 2500) };
    patch = { result: r };
  } else return json({ error: 'Acción no válida.' }, 400);

  const { error: e } = await db.from('generations').update(patch).eq('id', id).eq('user_id', user.id);
  if (e) { console.error(e); return json({ error: 'No se pudo guardar.' }, 500); }
  return json({ ok: true });
}
