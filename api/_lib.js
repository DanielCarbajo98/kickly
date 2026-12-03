// Utilidades compartidas por las funciones del servidor (Vercel no publica archivos que empiezan por "_").
import { createClient } from '@supabase/supabase-js';

export const PLATFORMS = {
  vinted: 'Vinted',
  wallapop: 'Wallapop',
  facebook: 'Facebook Marketplace',
  vestiaire: 'Vestiaire Collective',
  ebay: 'eBay',
  milanuncios: 'Milanuncios'
};

// Límites de cada plan. "window" en días: null = para siempre.
export const LIMITS = {
  free: { max: 1, window: null, platforms: 6 },
  pro: { max: 100, window: 30, platforms: 6 },
  reseller: { max: 600, window: 30, platforms: 6 }
};

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export function admin() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

// Lee el usuario a partir del token "Authorization: Bearer ..." que envía la app
export async function getUser(request, db) {
  const h = request.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}

export async function getProfile(db, user) {
  let { data } = await db.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (!data) {
    const ins = await db.from('profiles').insert({ id: user.id, email: user.email }).select('*').single();
    data = ins.data;
  }
  return data;
}

// Plan que se aplica de verdad (una suscripción cancelada vuelve a "free")
export function effectivePlan(p) {
  if (!p) return 'free';
  if (p.lifetime) return p.plan === 'reseller' && ['active', 'trialing'].includes(p.status) ? 'reseller' : 'pro';
  if (p.plan !== 'free' && ['active', 'trialing', 'past_due'].includes(p.status)) return p.plan;
  return 'free';
}

export async function usage(db, userId, plan) {
  const lim = LIMITS[plan];
  let q = db.from('generations').select('id', { count: 'exact', head: true }).eq('user_id', userId);
  if (lim.window) q = q.gte('created_at', new Date(Date.now() - lim.window * 86400000).toISOString());
  const { count } = await q;
  const used = count || 0;
  return { used, max: lim.max, remaining: Math.max(0, lim.max - used), window: lim.window };
}

export function siteUrl() {
  return (process.env.SITE_URL || 'https://kickly.app').replace(/\/$/, '');
}
