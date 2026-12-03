// Stripe avisa aquí de cada alta, cambio o baja de suscripción, y actualizamos el plan del usuario.
import Stripe from 'stripe';
import { admin, json } from './_lib.js';

const planFromPrice = id => {
  const e = process.env;
  if ([e.STRIPE_PRICE_PRO_MONTHLY, e.STRIPE_PRICE_PRO_YEARLY].includes(id)) return 'pro';
  if ([e.STRIPE_PRICE_RESELLER_MONTHLY, e.STRIPE_PRICE_RESELLER_YEARLY].includes(id)) return 'reseller';
  return null;
};

async function syncSubscription(db, sub) {
  const plan = planFromPrice(sub.items?.data?.[0]?.price?.id) || sub.metadata?.plan || 'free';
  const ended = ['canceled', 'incomplete_expired', 'unpaid'].includes(sub.status);
  const periodEnd = sub.current_period_end || sub.items?.data?.[0]?.current_period_end;
  const update = {
    plan: ended ? 'free' : plan,
    status: sub.status,
    stripe_subscription_id: sub.id,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null
  };
  const customer = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;
  const { data } = await db.from('profiles').update(update).eq('stripe_customer_id', customer).select('id');
  if (!data?.length && sub.metadata?.user_id) {
    await db.from('profiles').update({ ...update, stripe_customer_id: customer }).eq('id', sub.metadata.user_id);
  }
}

export async function POST(request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const body = await request.text();
  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    console.error('Firma de webhook no válida', e.message);
    return json({ error: 'firma no válida' }, 400);
  }
  try {
    const db = admin();
    if (event.type === 'checkout.session.completed') {
      const s = event.data.object;
      if (s.subscription) await syncSubscription(db, await stripe.subscriptions.retrieve(s.subscription));
    } else if (event.type.startsWith('customer.subscription.')) {
      await syncSubscription(db, event.data.object);
    }
    return json({ received: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'error procesando el evento' }, 500);
  }
}
