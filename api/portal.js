// Abre el portal de Stripe para cambiar de plan, ver facturas o cancelar.
import Stripe from 'stripe';
import { admin, getUser, getProfile, json, siteUrl } from './_lib.js';

export async function POST(request) {
  try {
    const db = admin();
    const user = await getUser(request, db);
    if (!user) return json({ error: 'Inicia sesión para continuar.' }, 401);
    const profile = await getProfile(db, user);
    if (!profile.stripe_customer_id) return json({ error: 'Todavía no tienes ninguna suscripción.' }, 400);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const s = await stripe.billingPortal.sessions.create({ customer: profile.stripe_customer_id, return_url: `${siteUrl()}/app` });
    return json({ url: s.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo abrir la gestión de tu suscripción.' }, 500);
  }
}
