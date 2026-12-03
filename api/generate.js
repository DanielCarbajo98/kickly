// Genera el anuncio con la API de Anthropic, comprobando antes el plan y los usos del usuario.
import { admin, getUser, getProfile, effectivePlan, usage, json, PLATFORMS } from './_lib.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const MAX_IMAGES = 3, MAX_IMAGE_BYTES = 900_000;
const clean = (s, n = 400) => String(s ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const cleanText = (s, n) => String(s ?? '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);

const PLATFORM_RULES = {
  vinted: 'Vinted: título con Marca + prenda + detalle + color + talla (máx. 60 caracteres). Descripción con estado, talla, medidas (axila a axila y largo) y defectos. Cierra con "Envío en 24 h. Acepto ofertas razonables." Normas de Vinted: no menciones otras webs, no uses marcas distintas a la del artículo ni frases como "inspirado en", y si es un lote dilo en el título.',
  wallapop: 'Wallapop: título corto y directo (máx. 50 caracteres): qué es, marca y modelo. Descripción con estado, qué incluye, motivo de venta y envío o entrega en mano.',
  facebook: 'Facebook Marketplace: título sencillo (máx. 60 caracteres). Descripción cercana que genere confianza: estado, medidas, zona de entrega y si se puede ver o probar.',
  vestiaire: 'Vestiaire Collective: tono de moda de lujo, preciso y sobrio. Título con marca, modelo y material. Descripción con estado detallado, materiales, medidas, accesorios incluidos y procedencia. Sin exageraciones.',
  ebay: 'eBay: título largo con todas las palabras clave (máx. 80 caracteres): marca, modelo, talla, color, año o referencia. Descripción completa y estructurada, con condiciones de envío.',
  milanuncios: 'Milanuncios: título claro sin mayúsculas ni signos de más (máx. 60 caracteres). Descripción con estado, características, motivo de venta y forma de entrega.'
};

export async function POST(request) {
  let db, user;
  try {
    db = admin();
    user = await getUser(request, db);
  } catch (e) {
    console.error(e);
    return json({ error: 'El servicio no está configurado todavía.' }, 500);
  }
  if (!user) return json({ error: 'Crea tu cuenta o inicia sesión para generar anuncios.' }, 401);
  if (!user.email_confirmed_at && !user.confirmed_at) return json({ error: 'Confirma tu email para continuar.' }, 403);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Petición no válida.' }, 400); }

  const f = body.fields || {};
  const fields = {
    marca: clean(f.brand, 60), prenda: clean(f.type, 80), talla: clean(f.size, 20),
    color: clean(f.color, 40), estado: clean(f.cond, 40), detalles: clean(f.det, 800)
  };
  if (!fields.prenda) return json({ error: 'Indica al menos qué artículo es.' }, 400);
  const platforms = (Array.isArray(body.platforms) ? body.platforms : []).filter(p => PLATFORMS[p]).slice(0, 6);
  if (!platforms.length) return json({ error: 'Elige al menos una plataforma.' }, 400);
  const style = body.style === 'gancho' ? 'gancho' : 'buscador';

  const images = (Array.isArray(body.images) ? body.images : []).slice(0, MAX_IMAGES).filter(s =>
    typeof s === 'string' && /^[A-Za-z0-9+/=]+$/.test(s) && s.length * 0.75 <= MAX_IMAGE_BYTES);

  const profile = await getProfile(db, user);
  const plan = effectivePlan(profile);
  const u = await usage(db, user.id, plan);
  if (u.remaining <= 0) {
    return json({ error: plan === 'free' ? 'Ya has usado tu anuncio gratis. Pásate a Pro para seguir.' : 'Has llegado al límite de tu plan este mes.', upgrade: true, plan, usage: u }, 402);
  }
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'El servicio de IA no está configurado todavía.' }, 500);

  const estilo = style === 'gancho'
    ? 'Títulos con gancho que inviten a hacer clic, sin mentir ni exagerar, empezando por la marca si la hay.'
    : 'Títulos optimizados para el buscador de cada plataforma, con las palabras que la gente escribe al buscar.';
  const datos = Object.entries(fields).map(([k, v]) => `${k}: ${v || 'no indicado'}`).join('\n');
  const reglas = platforms.map(p => '- ' + PLATFORM_RULES[p]).join('\n');
  const prompt = `Eres experto en vender artículos de segunda mano en España. Escribe un anuncio en español de España para cada plataforma indicada.

Datos del artículo:
${datos}

Reglas generales:
- ${estilo} Sin emojis y sin todo en mayúsculas.
- Descripciones de 300 a 700 caracteres, frases cortas, con saltos de línea. Menciona los defectos con honestidad.
- No inventes marca, talla, materiales ni referencias que no se indiquen o no se vean con claridad en las fotos. No afirmes que es original o auténtico si no se ha dicho.

Reglas por plataforma:
${reglas}

Precio con cabeza, en euros enteros: piensa en lo que se paga de verdad en España por artículos parecidos ya vendidos, no en lo que se pide. Ten en cuenta marca, demanda, estado y defectos. Da "objetivo" (lo que el vendedor puede cobrar de forma realista) y "minimo" (lo más bajo que debería aceptar, normalmente un 10-15 % menos). No des precio de publicación: lo calcula la app.

Responde solo con JSON válido, sin texto antes ni después:
{"anuncios":{${platforms.map(p => `"${p}":{"titulo":"","descripcion":""}`).join(',')}},"precio":{"objetivo":0,"minimo":0},"palabras_clave":["5 a 8 palabras"],"consejo":"un consejo breve y concreto para venderlo antes"}`;

  const content = [
    ...images.map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })),
    { type: 'text', text: prompt }
  ];

  let out;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 55_000);
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 3000, messages: [{ role: 'user', content }] })
    });
    clearTimeout(t);
    if (!r.ok) {
      console.error('Anthropic', r.status, await r.text());
      return json({ error: 'La IA no ha respondido. Inténtalo de nuevo en un momento.' }, 502);
    }
    const data = await r.json();
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    out = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  } catch (e) {
    console.error(e);
    return json({ error: 'No se pudo generar el anuncio. Inténtalo de nuevo.' }, 502);
  }

  await db.from('generations').insert({ user_id: user.id, platforms });
  const objetivo = Math.max(0, Math.round(+out?.precio?.objetivo || 0));
  const minimo = Math.max(0, Math.round(+out?.precio?.minimo || objetivo * 0.88));
  const publicar = objetivo < 20 ? Math.ceil(objetivo * 1.2) : Math.ceil(objetivo * 1.2 / 5) * 5;

  return json({
    anuncios: Object.fromEntries(platforms.map(p => [p, {
      titulo: clean(out?.anuncios?.[p]?.titulo, 120),
      descripcion: cleanText(out?.anuncios?.[p]?.descripcion, 2000)
    }])),
    precio: { publicar, objetivo, minimo },
    palabras_clave: (Array.isArray(out?.palabras_clave) ? out.palabras_clave : []).slice(0, 10).map(k => clean(k, 40)),
    consejo: clean(out?.consejo, 400),
    usage: { ...u, used: u.used + 1, remaining: u.remaining - 1 },
    plan
  });
}
