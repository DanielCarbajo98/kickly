// Canjea un código de Zero Club: activa Kickly Pro de por vida en la cuenta.
import { admin, getUser, getProfile, json } from './_lib.js';

export async function POST(request) {
  try {
    const db = admin();
    const user = await getUser(request, db);
    if (!user) return json({ error: 'Inicia sesión para canjear tu código.' }, 401);
    const { code } = await request.json().catch(() => ({}));
    const c = String(code || '').trim().toUpperCase().slice(0, 40);
    if (!c) return json({ error: 'Escribe tu código.' }, 400);
    const profile = await getProfile(db, user);
    if (profile.lifetime) return json({ ok: true, message: 'Tu cuenta ya tiene Pro de por vida.' });

    // Marca el código como usado solo si nadie lo ha usado antes (operación atómica)
    const { data, error } = await db.from('club_codes')
      .update({ used_by: user.id, used_at: new Date().toISOString() })
      .eq('code', c).is('used_by', null).select('code');
    if (error) throw error;
    if (!data?.length) return json({ error: 'Código no válido o ya usado.' }, 400);

    await db.from('profiles').update({ lifetime: true }).eq('id', user.id);
    return json({ ok: true, message: 'Listo: tienes Kickly Pro de por vida. Bienvenido, miembro de Zero Club.' });
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo canjear el código.' }, 500);
  }
}
