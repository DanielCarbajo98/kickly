// Genera las páginas estáticas de kickly.app. Uso: node scripts/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://kickly.app';
const TODAY = '2026-12-03';
const START = '/empezar';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const LOGO = `<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 30 32 4h24a4 4 0 0 1 4 4v24L34 58a4 4 0 0 1-5.6 0L6 35.6a4 4 0 0 1 0-5.6Z" fill="#FF5A36"/><circle cx="46" cy="18" r="5" fill="#fff"/><path d="M26 22v22M26 33l10-10M29 31l9 11" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

const PLATFORMS = [
  {
    slug: 'vinted', name: 'Vinted', short: 'Ropa de segunda mano',
    title: 'Generador de anuncios para Vinted: fotos, título, descripción y precio',
    desc: 'Crea anuncios de Vinted que venden: fotos mejoradas, títulos optimizados para el buscador, descripción completa y precio con margen para negociar. Prueba gratis.',
    h1: 'Anuncios para Vinted que se venden antes',
    intro: 'En Vinted compiten miles de prendas iguales. Gana la que tiene mejor primera foto, el título que coincide con lo que la gente busca y un precio que deja sitio a la oferta.',
    tips: [
      ['Título', 'Marca + prenda + detalle clave + color + talla. Es lo que la gente escribe en el buscador: "Sudadera Carhartt WIP logo bordado gris M".'],
      ['Fotos', 'Primera foto con la prenda entera, recta y con luz natural. Después trasera, etiqueta de marca, etiqueta de talla y cualquier defecto.'],
      ['Descripción', 'Estado real, medidas de axila a axila y largo, y los defectos a la vista. Evita devoluciones y malas valoraciones.'],
      ['Precio', 'Mira lo que se ha vendido, no lo que está publicado, y publica un 20 % por encima de lo que quieres cobrar: casi todo el mundo oferta.']
    ],
    faq: [
      ['¿Cómo hago que mis anuncios de Vinted salgan más arriba?', 'Usa en el título las palabras que la gente busca (marca, tipo de prenda, color y talla), rellena todos los campos del anuncio y responde rápido a los mensajes. Kickly escribe el título pensando en el buscador.'],
      ['¿Kickly publica directamente en Vinted?', 'No. Vinted no permite apps externas que publiquen por ti y puede bloquear cuentas que las usan. Kickly te deja el anuncio listo para copiar y lo publicas tú en un minuto, sin riesgo para tu cuenta.'],
      ['¿Qué precio pongo en Vinted?', 'El que quieres cobrar más un 20 %, porque el comprador casi siempre oferta a la baja. Kickly te calcula el precio de publicación, el objetivo y tu mínimo.']
    ]
  },
  {
    slug: 'wallapop', name: 'Wallapop', short: 'Todo tipo de artículos',
    title: 'Generador de anuncios para Wallapop: título, descripción y precio',
    desc: 'Haz anuncios de Wallapop que destacan: fotos limpias, títulos claros, descripciones completas y un precio pensado para la negociación. Primer anuncio gratis.',
    h1: 'Anuncios para Wallapop que reciben mensajes',
    intro: 'En Wallapop se regatea mucho y se compra cerca. Un buen anuncio responde a las preguntas antes de que te las hagan y deja margen para el regateo.',
    tips: [
      ['Título', 'Corto y directo: qué es, marca y modelo. Lo demás va en la descripción.'],
      ['Fotos', 'Fondo limpio, buena luz y el artículo entero. Si funciona, enséñalo encendido o en uso.'],
      ['Descripción', 'Estado, qué incluye, por qué lo vendes y si haces envío o entrega en mano. Menos preguntas, más ventas.'],
      ['Precio', 'Cuenta con el regateo: publica por encima de tu objetivo y fija tu mínimo antes de empezar a negociar.']
    ],
    faq: [
      ['¿Cómo vender más rápido en Wallapop?', 'Fotos claras, un título que diga exactamente qué es y un precio realista con margen para el regateo. Responder rápido a los mensajes también ayuda.'],
      ['¿Sirve Kickly para artículos que no son ropa?', 'Sí. En Wallapop puedes generar anuncios de electrónica, hogar, deporte o coleccionismo: Kickly adapta el texto al tipo de artículo.'],
      ['¿Puedo usar el mismo anuncio en Vinted y en Wallapop?', 'Sí, y con Kickly cada versión sale adaptada a cada plataforma, que no buscan igual ni negocian igual.']
    ]
  },
  {
    slug: 'facebook-marketplace', name: 'Facebook Marketplace', short: 'Venta local',
    title: 'Anuncios para Facebook Marketplace: descripción y precio con IA',
    desc: 'Crea anuncios para Facebook Marketplace con fotos cuidadas, título claro, descripción que genera confianza y precio con margen. Prueba Kickly gratis.',
    h1: 'Anuncios para Facebook Marketplace que generan confianza',
    intro: 'En Marketplace se compra a vecinos. La confianza vende: fotos reales, datos claros y una descripción que no deje dudas.',
    tips: [
      ['Título', 'Lo que es, marca y estado. Sencillo: la gente busca por palabras claras.'],
      ['Fotos', 'Varias fotos reales desde distintos ángulos. Nada de imágenes de catálogo.'],
      ['Descripción', 'Estado, medidas, zona de entrega y si se puede probar. Responde a las dudas típicas antes de que lleguen.'],
      ['Precio', 'Mira artículos parecidos en tu zona y deja margen: en la venta local también se negocia.']
    ],
    faq: [
      ['¿Qué hay que poner en un anuncio de Facebook Marketplace?', 'Título claro, varias fotos reales, estado, medidas, zona de entrega y precio. Kickly te lo deja todo redactado.'],
      ['¿Cómo evito estafas en Marketplace?', 'Vende en mano o con métodos de pago seguros, no compartas datos personales y desconfía de compradores que piden pagar por enlaces externos.'],
      ['¿Kickly publica en Facebook por mí?', 'No. Te prepara el anuncio y tú lo publicas en Marketplace en un minuto.']
    ]
  },
  {
    slug: 'vestiaire-collective', name: 'Vestiaire Collective', short: 'Moda de lujo',
    title: 'Anuncios para Vestiaire Collective: descripciones de moda de lujo',
    desc: 'Redacta anuncios para Vestiaire Collective con el nivel que pide el lujo: estado detallado, materiales, medidas y fotos de estudio. Prueba Kickly gratis.',
    h1: 'Anuncios para Vestiaire Collective al nivel del lujo',
    intro: 'Quien compra lujo de segunda mano quiere detalle y confianza. Cada defecto, cada material y cada medida cuentan.',
    tips: [
      ['Título', 'Marca, modelo exacto y material. En lujo, el nombre del modelo lo es todo.'],
      ['Fotos', 'Fondo neutro, detalles de costuras, herrajes, etiquetas y número de serie si lo tiene.'],
      ['Descripción', 'Estado descrito con precisión, materiales, medidas, accesorios incluidos (caja, dust bag, ticket) y procedencia.'],
      ['Precio', 'Compara con piezas vendidas del mismo modelo y estado. Ten en cuenta las comisiones de la plataforma.']
    ],
    faq: [
      ['¿Qué fotos pide Vestiaire Collective?', 'Fotos nítidas sobre fondo neutro y detalles de etiquetas, herrajes, costuras y cualquier marca de uso. El fondo de estudio de Kickly te ayuda.'],
      ['¿Kickly certifica que un artículo es original?', 'No. Kickly redacta y mejora el anuncio. La autenticidad la revisa la plataforma según sus propias reglas.'],
      ['¿Cómo describo el estado de un artículo de lujo?', 'Con precisión y sin adjetivos vagos: dónde está el uso, cuánto se nota y qué incluye. Kickly te lo estructura.']
    ]
  },
  {
    slug: 'ebay', name: 'eBay', short: 'Coleccionistas y extranjero',
    title: 'Generador de anuncios para eBay: títulos y descripciones que venden',
    desc: 'Crea anuncios para eBay con títulos llenos de palabras clave, descripciones completas y precios realistas para compradores de toda Europa. Prueba gratis.',
    h1: 'Anuncios para eBay que encuentran a su coleccionista',
    intro: 'eBay llega a compradores de otros países y a coleccionistas. Los títulos con palabras clave exactas y las descripciones completas marcan la diferencia.',
    tips: [
      ['Título', 'Aprovecha el espacio con palabras clave: marca, modelo, año, talla, color y referencia.'],
      ['Fotos', 'Muchas fotos y todos los ángulos. El comprador no puede verlo en persona.'],
      ['Descripción', 'Estado, medidas, referencias y condiciones de envío. Si vendes fuera de España, añade una versión en inglés.'],
      ['Precio', 'Busca artículos vendidos del mismo modelo para saber cuánto se paga de verdad.']
    ],
    faq: [
      ['¿Cómo escribir un buen título en eBay?', 'Usa todas las palabras clave relevantes: marca, modelo, año, talla, color y referencia. Kickly lo genera por ti.'],
      ['¿Kickly genera anuncios en inglés?', 'Kickly está pensado en español y podrá generar la versión en inglés para vender fuera.'],
      ['¿Qué vender en eBay en vez de en Vinted?', 'Coleccionables, camisetas de fútbol retro, piezas raras y todo lo que tiene más demanda fuera de España.']
    ]
  },
  {
    slug: 'milanuncios', name: 'Milanuncios', short: 'Anuncios clasificados',
    title: 'Anuncios para Milanuncios: título, descripción y precio con IA',
    desc: 'Redacta anuncios para Milanuncios claros y completos, con fotos mejoradas y precio con margen para negociar. Primer anuncio gratis con Kickly.',
    h1: 'Anuncios para Milanuncios claros y completos',
    intro: 'En Milanuncios se vende de todo y la gente compara rápido. Un anuncio limpio y completo se lleva los contactos.',
    tips: [
      ['Título', 'Qué es, marca y estado, sin mayúsculas ni signos de más.'],
      ['Fotos', 'Luz natural y fondo limpio. La primera foto decide si entran a tu anuncio.'],
      ['Descripción', 'Estado, características, motivo de venta y forma de entrega.'],
      ['Precio', 'Revisa anuncios parecidos y deja margen para la negociación.']
    ],
    faq: [
      ['¿Cómo destacar en Milanuncios sin pagar?', 'Con un título claro, buenas fotos y una descripción completa. Kickly te prepara las tres cosas.'],
      ['¿Kickly sirve para coches o inmuebles?', 'Kickly está pensado para artículos de segunda mano y reventa. Para coches o inmuebles no está optimizado.'],
      ['¿Puedo reutilizar el texto en otras webs?', 'Sí. El texto es tuyo y puedes copiarlo donde quieras.']
    ]
  }
];

const PLANS = [
  { id: 'free', name: 'Gratis', m: 0, y: 0, cta: 'Crear cuenta gratis', items: ['1 anuncio completo', 'Fotos mejoradas', 'Título, descripción y precio', 'Solo necesitas registrarte'] },
  { id: 'pro', name: 'Pro', m: 9.99, y: 99.9, best: true, cta: 'Empezar con Pro', items: ['100 anuncios al mes', 'Las 6 plataformas', 'Fondo de estudio para tus fotos', 'Precio con la regla del 20 %', 'Historial de anuncios'] },
  { id: 'reseller', name: 'Reseller', m: 24.99, y: 249.9, cta: 'Empezar con Reseller', items: ['Uso intensivo con límite justo', 'Todo lo de Pro', 'Varios artículos a la vez', 'Fondo eliminado con IA', 'Soporte prioritario'] }
];
const eur = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';

const FAQ_HOME = [
  ['¿Qué es Kickly?', 'Una herramienta que convierte las fotos de un artículo en un anuncio listo: fotos mejoradas, título, descripción y precio, adaptados a Vinted, Wallapop, Facebook Marketplace, Vestiaire Collective, eBay y Milanuncios.'],
  ['¿Es gratis?', 'Tu primer anuncio es gratis: solo tienes que crear una cuenta. Después puedes pasar al plan Pro o Reseller.'],
  ['¿Kickly publica los anuncios por mí?', 'No. Las plataformas no permiten apps externas que publiquen por ti y pueden bloquear cuentas que las usan. Kickly te deja todo listo para copiar y lo publicas tú en un minuto, sin riesgo.'],
  ['¿Cómo calcula el precio?', 'Mira lo que se paga por artículos parecidos y su estado, y aplica la regla del 20 %: te dice a cuánto publicar, cuánto esperar cobrar y tu mínimo.'],
  ['¿Puedo cancelar cuando quiera?', 'Sí. Sin permanencia: cancelas desde tu cuenta y mantienes el acceso hasta el final del periodo pagado.'],
  ['¿Qué pasa con mis fotos?', 'Las mejoras de luz, color y recorte se hacen en tu propio dispositivo. Solo se envían a la IA las imágenes necesarias para redactar el anuncio.']
];

function head({ title, desc, path, extra = [] }) {
  const url = SITE + path;
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kickly">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FF5A36">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-96.png" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..800&family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/k.css">
${extra.join('\n')}
</head>
<body>
<nav class="nav" aria-label="Principal"><div class="wrap">
<a class="logo" href="/" aria-label="Kickly, inicio">${LOGO}kickly</a>
<ul>
<li class="hide-s"><a href="/#plataformas">Plataformas</a></li>
<li class="hide-s"><a href="/#precios">Precios</a></li>
<li class="hide-s"><a href="/guias/regla-del-20">Guía de precios</a></li>
<li><a class="btn acc sm" href="${START}">Prueba gratis</a></li>
</ul>
</div></nav>
`;
}

const foot = `<footer><div class="wrap">
<div><a class="logo" href="/" style="margin-bottom:10px">${LOGO}kickly</a><p>Anuncios de segunda mano que se venden antes. Hecho en Zaragoza.</p></div>
<div><b>Plataformas</b><ul>${PLATFORMS.map(p => `<li><a href="/${p.slug}">${p.name}</a></li>`).join('')}</ul></div>
<div><b>Recursos</b><ul><li><a href="/guias/regla-del-20">La regla del 20 %</a></li><li><a href="/#precios">Precios</a></li><li><a href="/#preguntas">Preguntas</a></li></ul></div>
<div><b>Legal</b><ul><li><a href="/aviso-legal">Aviso legal</a></li><li><a href="/privacidad">Privacidad</a></li></ul></div>
</div>
<div class="wrap" style="display:block;margin-top:28px">© 2026 Kickly · kickly.app · Kickly no está afiliado a Vinted, Wallapop, Meta, Vestiaire Collective, eBay ni Milanuncios.</div>
</footer>
</body>
</html>
`;

const ORG = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Kickly', url: SITE, logo: SITE + '/apple-touch-icon.png' };
const faqLd = list => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
const faqHtml = list => list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');

const HOODIE = `<svg viewBox="0 0 200 220" aria-hidden="true"><path d="M70 22c8 14 52 14 60 0l34 18 22 140-26 6-10-90v120H46V96l-10 90-26-6 22-140Z" fill="#2B2B2E"/><path d="M70 22c4 26 56 26 60 0" fill="none" stroke="#3E3E42" stroke-width="10"/><path d="M84 46v26M116 46v26" stroke="#55555A" stroke-width="3" stroke-linecap="round"/><rect x="74" y="120" width="52" height="34" rx="6" fill="#3A3A3E"/><rect x="84" y="94" width="32" height="12" rx="3" fill="#E8E6E0"/></svg>`;

function home() {
  const plansHtml = PLANS.map(p => `<div class="plan${p.best ? ' best' : ''}" data-plan="${p.id}">
<h3>${p.name}</h3>
<div class="p"><span data-m="${eur(p.m)}" data-y="${eur(p.y)}">${eur(p.m)}</span> <small data-m="${p.m ? '/mes' : 'para siempre'}" data-y="${p.m ? '/año' : 'para siempre'}">${p.m ? '/mes' : 'para siempre'}</small></div>
<ul>${p.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
<a class="btn ${p.best ? 'acc' : ''}" href="${START}?plan=${p.id}">${p.cta}</a>
</div>`).join('\n');
  const app = { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Kickly', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', url: SITE, inLanguage: 'es',
    description: 'Generador de anuncios de segunda mano: fotos mejoradas, título, descripción y precio para Vinted, Wallapop, Facebook Marketplace, Vestiaire Collective, eBay y Milanuncios.',
    offers: PLANS.map(p => ({ '@type': 'Offer', name: p.name, price: p.m.toFixed(2), priceCurrency: 'EUR' })) };
  return head({
    title: 'Kickly · Anuncios para Vinted, Wallapop y más en 1 minuto',
    desc: 'Sube las fotos y Kickly te da el anuncio listo: fotos mejoradas, título que posiciona, descripción completa y precio con margen. Vinted, Wallapop, eBay y más. Primer anuncio gratis.',
    path: '/',
    extra: [ld(ORG), ld({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Kickly', url: SITE, inLanguage: 'es' }), ld(app), ld(faqLd(FAQ_HOME))]
  }) + `<main>
<section class="wrap hero">
<div>
<span class="pill"><i></i>Primer anuncio gratis</span>
<h1>Tu anuncio de segunda mano, listo para vender en 1 minuto.</h1>
<p class="lead" style="margin-top:20px">Sube las fotos. Kickly las mejora, escribe el título y la descripción y te dice a cuánto publicar para Vinted, Wallapop, Facebook Marketplace, Vestiaire Collective, eBay y Milanuncios.</p>
<div class="ctas"><a class="btn acc" href="${START}">Crear mi primer anuncio gratis</a><a class="btn" href="#como-funciona">Ver cómo funciona</a></div>
<small>Sin tarjeta. Solo necesitas registrarte con tu email.</small>
</div>
<div class="listing" aria-label="Ejemplo de anuncio generado con Kickly">
<div class="photo">${HOODIE}<span class="ba">Foto mejorada</span><span class="tag"><small>Publícalo a</small>60 €</span></div>
<div class="meta">
<p class="ttl">Sudadera Carhartt WIP logo bordado gris talla M</p>
<p class="desc">Sudadera con capucha en muy buen estado, apenas usada. Axila a axila 58 cm, largo 70 cm. Logo bordado intacto. Envío en 24 h.</p>
<div class="chips"><span>Quieres cobrar: 50 €</span><span>Tu mínimo: 44 €</span><span>Vinted</span><span>Wallapop</span></div>
</div>
</div>
</section>

<section class="soft band" id="plataformas"><div class="wrap">
<h2>Un anuncio, adaptado a cada plataforma.</h2>
<p class="lead" style="margin-top:14px">Cada web busca y negocia distinto. Kickly cambia el título, el tono y los detalles para cada una.</p>
<div class="plats">${PLATFORMS.map(p => `<a href="/${p.slug}"><b>${p.name}</b><span>${p.short}</span></a>`).join('')}</div>
</div></section>

<section class="band" id="como-funciona"><div class="wrap">
<h2>Tres pasos. Un minuto.</h2>
<ol class="steps">
<li><h3>Sube tus fotos</h3><p class="mut" style="margin-top:8px">Desde el móvil, hasta 8 fotos. Kickly corrige la luz y el color, enfoca y recorta al formato de cada plataforma.</p></li>
<li><h3>Rellena lo básico</h3><p class="mut" style="margin-top:8px">Marca, prenda, talla y estado. La IA mira tus fotos y escribe el título, la descripción y las palabras clave.</p></li>
<li><h3>Copia y publica</h3><p class="mut" style="margin-top:8px">Copias el texto, descargas las fotos y lo publicas tú. Tu cuenta, siempre segura.</p></li>
</ol>
<div class="feat">
<div><h3>Fotos que paran el scroll</h3><p>Luz, color, nitidez y fondo de estudio blanco, gris o negro. Todo en tu móvil, sin apps.</p></div>
<div><h3>Títulos que posicionan</h3><p>Escritos con las palabras que la gente busca en cada plataforma, no con adjetivos de relleno.</p></div>
<div><h3>Descripciones honestas</h3><p>Estado, medidas y defectos contados con claridad. Menos preguntas y menos devoluciones.</p></div>
<div><h3>Precio con cabeza</h3><p>A cuánto publicar, cuánto esperar cobrar y de cuánto no bajar, según lo que se paga de verdad.</p></div>
</div>
</div></section>

<section class="soft band"><div class="wrap rule">
<div>
<h2>La regla del 20 %.</h2>
<p class="lead" style="margin-top:16px">Si quieres cobrar 100 €, publícalo a 120 €. El comprador oferta, cerráis en 100 € y se va contento porque cree que ha ahorrado 20 €. Tú ya contabas con ello.</p>
<a class="btn" style="margin-top:24px" href="/guias/regla-del-20">Leer la guía completa</a>
</div>
<div class="ladder" aria-label="Ejemplo de la regla del 20 %">
<div class="hi"><span>Lo publicas a</span><b>120 €</b></div>
<div><span>El comprador oferta</span><b>90 €</b></div>
<div><span>Cerráis en</span><b>100 €</b></div>
<div><span>Él cree que ahorra</span><b>20 €</b></div>
</div>
</div></section>

<section class="band" id="precios"><div class="wrap">
<h2>Precios claros. Sin permanencia.</h2>
<div class="toggle" role="group" aria-label="Periodo de facturación"><button type="button" class="on" data-per="m">Mensual</button><button type="button" data-per="y">Anual · 2 meses gratis</button></div>
<div class="prices">${plansHtml}</div>
<div class="club"><span><b>¿Eres miembro de Zero Club?</b> Tienes Kickly Pro gratis de por vida.</span><a class="btn sm" href="${START}?plan=zero-club">Activar con mi membresía</a></div>
</div></section>

<section class="soft band" id="preguntas"><div class="wrap" style="max-width:860px">
<h2>Preguntas frecuentes</h2>
<div style="margin-top:20px">${faqHtml(FAQ_HOME)}</div>
</div></section>

<section class="band"><div class="wrap">
<div class="cta"><div><h2>Tu próximo anuncio, gratis.</h2><p style="margin-top:10px">Regístrate y crea tu primer anuncio completo sin pagar nada.</p></div><a class="btn acc" href="${START}">Crear cuenta gratis</a></div>
</div></section>
</main>
<script>
{
  const bs = document.querySelectorAll('.toggle button');
  bs.forEach(b => b.addEventListener('click', () => {
    bs.forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('[data-m]').forEach(el => { el.textContent = el.dataset[b.dataset.per]; });
  }));
}
</script>
` + foot;
}

function platform(p) {
  const others = PLATFORMS.filter(x => x !== p);
  return head({
    title: p.title, desc: p.desc, path: '/' + p.slug,
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], [p.name, '/' + p.slug]])), ld(faqLd(p.faq))]
  }) + `<main>
<section class="wrap band" style="padding-bottom:0">
<p class="crumbs"><a href="/">Inicio</a> / ${p.name}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead" style="margin-top:18px">${esc(p.intro)}</p>
<div class="ctas" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:26px"><a class="btn acc" href="${START}">Crear mi anuncio de ${p.name} gratis</a></div>
</section>
<section class="wrap band"><div class="prose">
<h2>Cómo hacer un anuncio de ${p.name} que venda</h2>
${p.tips.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('\n')}
<h2>Lo que hace Kickly por ti</h2>
<ul>
<li><strong>Mejora tus fotos</strong>: luz, color, nitidez, recorte y fondo de estudio.</li>
<li><strong>Escribe el título y la descripción</strong> pensando en cómo se busca en ${p.name}.</li>
<li><strong>Te da tres precios</strong>: a cuánto publicar, cuánto cobrar y tu mínimo, con <a href="/guias/regla-del-20">la regla del 20 %</a>.</li>
<li><strong>Lo publicas tú</strong>: copias, pegas y listo. Tu cuenta nunca corre riesgo.</li>
</ul>
<h2>Preguntas frecuentes sobre ${p.name}</h2>
${faqHtml(p.faq)}
<h2>Otras plataformas</h2>
<p>${others.map(o => `<a href="/${o.slug}">Anuncios para ${o.name}</a>`).join(' · ')}</p>
</div></section>
<section class="wrap band" style="padding-top:0"><div class="cta"><div><h2>Prueba Kickly con ${p.name}.</h2><p style="margin-top:10px">Tu primer anuncio completo es gratis.</p></div><a class="btn acc" href="${START}">Crear cuenta gratis</a></div></section>
</main>
` + foot;
}

function guide() {
  const rows = [[20, 24, 18], [50, 60, 45], [100, 120, 90], [200, 240, 180]];
  const faq = [
    ['¿Por qué publicar un 20 % por encima?', 'Porque en las webs de segunda mano casi todo el mundo oferta a la baja. Si publicas al precio que quieres, acabas cobrando menos.'],
    ['¿Funciona en todas las plataformas?', 'Funciona donde se negocia: Vinted, Wallapop, Facebook Marketplace y Milanuncios. En plataformas de precio fijo, como algunas subastas o tiendas, ajusta la estrategia.'],
    ['¿Y si nadie me hace ofertas?', 'Probablemente te has pasado del precio de mercado. Baja un 10 % tras una semana sin interesados.']
  ];
  return head({
    title: 'La regla del 20 %: qué precio poner en Vinted y Wallapop',
    desc: 'Cómo poner precio a lo que vendes en Vinted o Wallapop: publica un 20 % por encima, deja que te oferten y cierra en tu precio. Ejemplos y tabla.',
    path: '/guias/regla-del-20',
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], ['Guías', '/guias/regla-del-20'], ['La regla del 20 %', '/guias/regla-del-20']])),
      ld({ '@context': 'https://schema.org', '@type': 'Article', headline: 'La regla del 20 %: qué precio poner en Vinted y Wallapop', inLanguage: 'es', datePublished: TODAY, dateModified: TODAY, author: { '@type': 'Organization', name: 'Kickly' }, publisher: ORG }),
      ld(faqLd(faq))]
  }) + `<main><section class="wrap band"><div class="prose">
<p class="crumbs"><a href="/">Inicio</a> / Guías / La regla del 20 %</p>
<h1>La regla del 20 %: el precio que ganas negociando</h1>
<p class="lead" style="margin-top:18px">Si quieres cobrar 100 €, publica a 120 €. El comprador te ofertará a la baja, cerraréis en 100 € y se irá contento pensando que ha ahorrado 20 €. Tú ya contabas con ello.</p>
<h2>Por qué funciona</h2>
<p>En Vinted, Wallapop o Marketplace casi nadie compra al precio publicado: se oferta. Si publicas justo al precio que quieres, la oferta te lo baja y cobras menos. Si cuentas con la oferta desde el principio, el regateo juega a tu favor.</p>
<h2>Los 4 pasos</h2>
<ol>
<li><strong>Decide con cabeza lo que quieres cobrar</strong>: mira artículos iguales ya vendidos, no los publicados, y ajusta por marca, estado y defectos.</li>
<li><strong>Publica un 20 % por encima</strong> de ese precio.</li>
<li><strong>Deja que te oferten</strong> y cierra en tu precio objetivo.</li>
<li><strong>Fija tu mínimo</strong>, un 10–15 % por debajo del objetivo, y no bajes de ahí.</li>
</ol>
<h2>Ejemplos</h2>
<div class="scroll"><table><thead><tr><th class="n">Quieres cobrar</th><th class="n">Lo publicas a</th><th class="n">Oferta típica</th><th class="n">Cerráis en</th><th class="n">Él cree que ahorra</th></tr></thead>
<tbody>${rows.map(([a, b, c]) => `<tr><td class="n">${a} €</td><td class="n">${b} €</td><td class="n">${c} €</td><td class="n">${a} €</td><td class="n">${b - a} €</td></tr>`).join('')}</tbody></table></div>
<h2>Con cabeza: el límite de la regla</h2>
<p>El 20 % de más tiene que seguir siendo un precio creíble. Si te pasas del precio de mercado, nadie oferta: simplemente pasan de largo. Por eso el punto de partida siempre es lo que se paga de verdad.</p>
<h2>Kickly lo calcula por ti</h2>
<p>Cuando generas un anuncio, Kickly te da los tres precios: a cuánto publicar, cuánto esperar cobrar y tu mínimo.</p>
<p style="margin-top:20px"><a class="btn acc" href="${START}">Probar gratis</a></p>
<h2>Preguntas frecuentes</h2>
${faqHtml(faq)}
</div></section></main>
` + foot;
}

function simple(path, title, desc, body, robots) {
  return head({ title, desc, path, extra: robots ? ['<meta name="robots" content="noindex">'] : [] }).replace('<meta name="robots" content="index,follow,max-image-preview:large">\n', '') + `<main><section class="wrap band"><div class="prose">${body}</div></section></main>\n` + foot;
}

const pages = {
  'index.html': home(),
  'guias/regla-del-20.html': guide(),
  'empezar.html': simple('/empezar', 'Empieza gratis · Kickly', 'Crea tu cuenta de Kickly y genera tu primer anuncio gratis.',
    `<h1>Estamos abriendo Kickly.</h1>
<p class="lead" style="margin-top:18px">La app está en sus últimos ajustes. Escríbenos a <strong>[TU EMAIL DE CONTACTO]</strong> y te damos acceso anticipado con tu primer anuncio gratis.</p>
<p style="margin-top:14px">¿Eres miembro de Zero Club? Indícalo en tu mensaje: tu plan Pro es gratis de por vida.</p>
<p style="margin-top:24px"><a class="btn" href="/">Volver al inicio</a></p>`, true),
  'aviso-legal.html': simple('/aviso-legal', 'Aviso legal · Kickly', 'Aviso legal de Kickly.',
    `<h1>Aviso legal</h1>
<p style="margin-top:18px"><strong>Titular</strong>: Daniel Carbajo Fernández · NIF: [TU NIF] · Domicilio: [TU DIRECCIÓN FISCAL] · Contacto: [TU EMAIL].</p>
<h2>Objeto</h2><p>Kickly (kickly.app) es una herramienta online que ayuda a crear anuncios de artículos de segunda mano: mejora de fotos y redacción de título, descripción y precio orientativo. Los anuncios los publica siempre el usuario en cada plataforma.</p>
<h2>Responsabilidad</h2><p>Los textos y precios generados son orientativos. El usuario es responsable de revisarlos y de lo que publica. Kickly no está afiliado a Vinted, Wallapop, Meta, Vestiaire Collective, eBay ni Milanuncios; sus nombres se usan solo para describir con qué plataformas es compatible la herramienta.</p>
<h2>Propiedad intelectual</h2><p>El diseño, la marca y el código de Kickly pertenecen a su titular. Los textos generados para el usuario son del usuario.</p>
<h2>Legislación</h2><p>Se aplica la legislación española.</p>`, true),
  'privacidad.html': simple('/privacidad', 'Privacidad · Kickly', 'Política de privacidad de Kickly.',
    `<h1>Política de privacidad</h1>
<p style="margin-top:18px"><strong>Responsable</strong>: Daniel Carbajo Fernández · [TU NIF] · [TU EMAIL].</p>
<h2>Qué datos tratamos</h2><ul><li>Datos de cuenta: email y contraseña cifrada.</li><li>Datos de pago: los gestiona el proveedor de pagos; Kickly no guarda números de tarjeta.</li><li>Contenido que generas: fotos que envías para redactar el anuncio y textos generados.</li></ul>
<h2>Para qué</h2><p>Prestar el servicio, gestionar tu suscripción y enviarte avisos de tu cuenta.</p>
<h2>Fotos</h2><p>Las mejoras de luz, color y recorte se hacen en tu dispositivo. Solo se envían a nuestro proveedor de IA las imágenes necesarias para redactar el anuncio.</p>
<h2>Proveedores</h2><p>[LISTA DE PROVEEDORES: alojamiento, base de datos, pagos, IA, email].</p>
<h2>Tus derechos</h2><p>Puedes acceder, rectificar o borrar tus datos escribiendo a [TU EMAIL]. También puedes reclamar ante la Agencia Española de Protección de Datos.</p>
<p style="margin-top:24px"><em>Este texto es una base. Revísalo con un profesional antes de lanzar.</em></p>`, true),
  '404.html': simple('/404', 'Página no encontrada · Kickly', 'Esta página no existe.',
    `<h1>Esta página no existe.</h1><p class="lead" style="margin-top:18px">Puede que la hayamos movido.</p><p style="margin-top:24px"><a class="btn acc" href="/">Ir al inicio</a></p>`, true)
};
for (const p of PLATFORMS) pages[p.slug + '.html'] = platform(p);

for (const [f, html] of Object.entries(pages)) {
  const out = join(ROOT, f); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
}

const urls = ['/', ...PLATFORMS.map(p => '/' + p.slug), '/guias/regla-del-20'];
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u === '/' ? '/' : u}</loc><lastmod>${TODAY}</lastmod><priority>${u === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /empezar\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('Páginas generadas:', Object.keys(pages).length);
