// Devuelve el plan del usuario y cuántos anuncios le quedan.
import { admin, getUser, getProfile, effectivePlan, usage, json } from './_lib.js';

export async function GET(request) {
  try {
    const db = admin();
    const user = await getUser(request, db);
    if (!user) return json({ error: 'Inicia sesión para continuar.' }, 401);
    const profile = await getProfile(db, user);
    const plan = effectivePlan(profile);
    return json({
      email: user.email,
      plan,
      lifetime: !!profile.lifetime,
      paid: !!profile.stripe_customer_id,
      renews: profile.current_period_end,
      usage: await usage(db, user.id, plan)
    });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo cargar tu cuenta.' }, 500);
  }
}
