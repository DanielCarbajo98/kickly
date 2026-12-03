// Crea una página de pago de Stripe para suscribirse a Pro o Reseller.
import Stripe from 'stripe';
import { admin, getUser, getProfile, json, siteUrl } from './_lib.js';

const PRICES = {
  'pro:monthly': 'STRIPE_PRICE_PRO_MONTHLY',
  'pro:yearly': 'STRIPE_PRICE_PRO_YEARLY',
  'reseller:monthly': 'STRIPE_PRICE_RESELLER_MONTHLY',
  'reseller:yearly': 'STRIPE_PRICE_RESELLER_YEARLY'
};

export async function POST(request) {
  try {
    const db = admin();
    const user = await getUser(request, db);
    if (!user) return json({ error: 'Inicia sesión para continuar.' }, 401);
    const { plan, period } = await request.json().catch(() => ({}));
    const envName = PRICES[`${plan}:${period === 'yearly' ? 'yearly' : 'monthly'}`];
    const price = envName && process.env[envName];
    if (!price) return json({ error: 'Plan no disponible.' }, 400);

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const profile = await getProfile(db, user);
    let customer = profile.stripe_customer_id;
    if (!customer) {
      const c = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
      customer = c.id;
      await db.from('profiles').update({ stripe_customer_id: customer }).eq('id', user.id);
    }
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: user.id,
      line_items: [{ price, quantity: 1 }],
      allow_promotion_codes: true,
      subscription_data: { metadata: { user_id: user.id, plan } },
      success_url: `${siteUrl()}/app?pago=ok`,
      cancel_url: `${siteUrl()}/app?pago=cancelado`,
      locale: 'es'
    });
    return json({ url: session.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo abrir el pago. Inténtalo de nuevo.' }, 500);
  }
}
