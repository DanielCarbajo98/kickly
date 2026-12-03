// Genera las páginas estáticas de kickly.app. Uso: node scripts/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES } from './guides.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://kickly.app';
const TODAY = '2026-12-03';
const START = '/app';
const FONTS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..800&family=Geist:wght@400;500;600&display=swap';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const LOGO = `<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><path d="M6 30 32 4h24a4 4 0 0 1 4 4v24L34 58a4 4 0 0 1-5.6 0L6 35.6a4 4 0 0 1 0-5.6Z" fill="#FF5A36"/><circle cx="46" cy="18" r="5" fill="#fff"/><path d="M26 22v22M26 33l10-10M29 31l9 11" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;

const PLATFORMS = [
  {
    slug: 'vinted', name: 'Vinted', short: 'Ropa de segunda mano',
    title: 'Generador de anuncios para Vinted con IA | Kickly',
    desc: 'Crea anuncios de Vinted que venden: título que sale en el buscador, descripción completa y precio con margen para negociar. Gratis.',
    h1: 'Anuncios para Vinted que se venden antes',
    intro: 'En Vinted compiten miles de prendas iguales. Gana la que tiene mejor primera foto, el título que coincide con lo que la gente busca y un precio que deja sitio a la oferta.',
    tips: [
      ['Título', 'Marca + prenda + detalle clave + color + talla. Es lo que la gente escribe en el buscador: "Sudadera Carhartt WIP logo bordado gris M".'],
      ['Fotos', 'Hasta 20 fotos, hechas por ti. La primera, con la prenda entera, recta y con luz natural; después trasera, etiquetas y defectos. Ojo: las normas de Vinted no permiten editar las imágenes, así que súbelas tal cual.'],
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
    title: 'Generador de anuncios para Wallapop con IA | Kickly',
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
    title: 'Anuncios para Facebook Marketplace con IA | Kickly',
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
    title: 'Anuncios para Vestiaire Collective con IA | Kickly',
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
    title: 'Generador de anuncios para eBay con IA | Kickly',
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
    title: 'Anuncios para Milanuncios con IA | Kickly',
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
  { id: 'free', name: 'Gratis', m: 0, y: 0, cta: 'Crear cuenta gratis', items: ['1 anuncio completo', 'Título, descripción y precio', 'Nota del anuncio y revisión de fotos', 'Solo necesitas registrarte'] },
  { id: 'pro', name: 'Pro', m: 9.99, y: 99.9, best: true, cta: 'Empezar con Pro', items: ['100 anuncios al mes', 'Las 6 plataformas', 'Fondo de estudio para tus fotos', 'Precio con la regla del 20 %', 'Revisión de fotos con IA', 'Historial y control de ventas'] },
  { id: 'reseller', name: 'Reseller', m: 24.99, y: 249.9, cta: 'Empezar con Reseller', items: ['600 anuncios al mes', 'Todo lo de Pro', 'Soporte prioritario', 'Próximamente: varios artículos a la vez', 'Próximamente: fondo eliminado con IA'] }
];
const eur = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';

const FAQ_HOME = [
  ['¿Qué es Kickly?', 'Una herramienta que convierte las fotos de un artículo en un anuncio listo: fotos mejoradas, título, descripción y precio, adaptados a Vinted, Wallapop, Facebook Marketplace, Vestiaire Collective, eBay y Milanuncios.'],
  ['¿Es gratis?', 'Tu primer anuncio es gratis: solo tienes que crear una cuenta. Después puedes pasar al plan Pro o Reseller.'],
  ['¿Kickly publica los anuncios por mí?', 'No. Las plataformas no permiten apps externas que publiquen por ti y pueden bloquear cuentas que las usan. Kickly te deja todo listo para copiar y lo publicas tú en un minuto, sin riesgo.'],
  ['¿Cómo calcula el precio?', 'Combina las ventas reales que los usuarios de Kickly marcan como vendidas, los precios que tú hayas visto en artículos iguales y el estado del tuyo. Luego aplica la regla del 20 %: a cuánto publicar, cuánto esperar cobrar y tu mínimo.'],
  ['¿Puedo cancelar cuando quiera?', 'Sí. Sin permanencia: cancelas desde tu cuenta y mantienes el acceso hasta el final del periodo pagado.'],
  ['¿Puedo subir fotos editadas a Vinted?', 'No. Las normas de Vinted no permiten editar las imágenes: usa tus fotos originales. Las fotos mejoradas de Kickly son para Wallapop, eBay y el resto, siempre mostrando el artículo tal como es.'],
  ['¿Qué pasa con mis fotos?', 'Las mejoras de luz, color y recorte se hacen en tu propio dispositivo. Solo se envían a la IA las imágenes necesarias para redactar el anuncio.']
];

function head({ title, desc, path, extra = [], type = 'website', published }) {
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
<meta property="og:type" content="${type}">${published ? `\n<meta property="article:published_time" content="${published}">\n<meta property="article:modified_time" content="${TODAY}">` : ''}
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
<link rel="preload" as="style" href="${FONTS}">
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>
<link rel="stylesheet" href="/assets/k.css">
${extra.join('\n')}
</head>
<body>
<nav class="nav" aria-label="Principal"><div class="wrap">
<a class="logo" href="/" aria-label="Kickly, inicio">${LOGO}kickly</a>
<ul>
<li class="hide-s"><a href="/#plataformas">Plataformas</a></li>
<li class="hide-s"><a href="/#precios">Precios</a></li>
<li class="hide-s"><a href="/guias">Guías</a></li>
<li class="hide-s"><a href="/herramientas">Herramientas gratis</a></li>
<li><a class="btn acc sm" href="${START}">Prueba gratis</a></li>
</ul>
</div></nav>
`;
}

const foot = `<footer><div class="wrap">
<div><a class="logo" href="/" style="margin-bottom:10px">${LOGO}kickly</a><p>Anuncios de segunda mano que se venden antes. Hecho en Zaragoza.</p></div>
<div><b>Plataformas</b><ul>${PLATFORMS.map(p => `<li><a href="/${p.slug}">${p.name}</a></li>`).join('')}</ul></div>
<div><b>Recursos</b><ul><li><a href="/guias">Guías para vender</a></li><li><a href="/guias/como-vender-en-vinted">Cómo vender en Vinted</a></li><li><a href="/guias/hacienda-vinted-wallapop">Hacienda y DAC7</a></li><li><a href="/herramientas/calculadora-de-precio">Calculadora de precio</a></li><li><a href="/herramientas/generador-de-titulos">Generador de títulos</a></li><li><a href="/#precios">Precios</a></li></ul></div>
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
    title: 'Kickly: anuncios para Vinted y Wallapop en 1 minuto',
    desc: 'Sube las fotos y Kickly te da el anuncio listo: título que posiciona, descripción y precio con margen. Para Vinted, Wallapop, eBay y más. Primero gratis.',
    path: '/',
    extra: [ld(ORG), ld({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Kickly', url: SITE, inLanguage: 'es' }), ld(app), ld(faqLd(FAQ_HOME))]
  }) + `<main>
<section class="wrap hero">
<div>
<span class="pill"><i></i>Primer anuncio gratis</span>
<h1>Tu anuncio de segunda mano, listo para vender en 1 minuto.</h1>
<p class="lead" style="margin-top:20px">Sube las fotos. Kickly escribe el título y la descripción, te dice a cuánto publicar y prepara tus fotos para Vinted, Wallapop, Facebook Marketplace, Vestiaire Collective, eBay y Milanuncios.</p>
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
<li><h3>Sube tus fotos</h3><p class="mut" style="margin-top:8px">Desde el móvil, hasta 8 fotos. Kickly las mira para escribir el anuncio y, donde está permitido, corrige la luz, enfoca y recorta.</p></li>
<li><h3>Rellena lo básico</h3><p class="mut" style="margin-top:8px">Marca, prenda, talla y estado. La IA mira tus fotos y escribe el título, la descripción y las palabras clave.</p></li>
<li><h3>Copia y publica</h3><p class="mut" style="margin-top:8px">Copias el texto, descargas las fotos y lo publicas tú. Tu cuenta, siempre segura.</p></li>
</ol>
<div class="feat">
<div><h3>Fotos que paran el scroll</h3><p>Luz, color, nitidez y fondo de estudio para las plataformas que lo permiten. Para Vinted, que no admite fotos editadas, te dice qué enseñar. Todo en tu móvil.</p></div>
<div><h3>Títulos que posicionan</h3><p>Escritos con las palabras que la gente busca en cada plataforma, no con adjetivos de relleno.</p></div>
<div><h3>Descripciones honestas</h3><p>Estado, medidas y defectos contados con claridad. Menos preguntas y menos devoluciones.</p></div>
<div><h3>Nota del anuncio</h3><p>Antes de publicar, Kickly puntúa tu anuncio, revisa tus fotos con IA y te dice qué falta: la etiqueta, las medidas, los defectos.</p></div>
<div><h3>Control de ventas</h3><p>Tus anuncios guardados, lo que has vendido, lo que has ganado y cuánto te queda para los límites de Hacienda.</p></div>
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

<section class="band" id="guias"><div class="wrap">
<h2>Aprende a vender más. Gratis.</h2>
<p class="lead" style="margin-top:14px">Guías claras y herramientas sin registro para vender mejor en Vinted, Wallapop y el resto.</p>
<div class="cards">${TOOLS.map(t => toolCard(...t)).join('')}${['como-vender-en-vinted', 'fotos-para-vender', 'hacienda-vinted-wallapop', 'vinted-o-wallapop'].map(s => card(G[s])).join('')}</div>
<p style="margin-top:22px"><a class="btn" href="/guias">Ver todas las guías</a></p>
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
${p.slug === 'vinted' ? '<li><strong>Te dice qué fotos hacer</strong>: Vinted no admite fotos editadas, así que Kickly te ayuda a hacerlas bien desde el principio.</li>' : '<li><strong>Mejora tus fotos</strong>: luz, color, nitidez y recorte, sin cambiar cómo es el artículo.</li>'}
<li><strong>Escribe el título y la descripción</strong> pensando en cómo se busca en ${p.name}.</li>
<li><strong>Te da tres precios</strong>: a cuánto publicar, cuánto cobrar y tu mínimo, con <a href="/guias/regla-del-20">la regla del 20 %</a>.</li>
<li><strong>Lo publicas tú</strong>: copias, pegas y listo. Tu cuenta nunca corre riesgo.</li>
</ul>
<h2>Preguntas frecuentes sobre ${p.name}</h2>
${faqHtml(p.faq)}
<h2>Guías relacionadas</h2>
<ul>${relatedFor(p.slug).map(g => `<li><a href="/guias/${g.slug}">${esc(g.h1)}</a></li>`).join('')}<li><a href="/herramientas/calculadora-de-precio">Calculadora de precio gratis</a></li><li><a href="/herramientas/generador-de-titulos">Generador de títulos gratis</a></li></ul>
<h2>Otras plataformas</h2>
<p>${others.map(o => `<a href="/${o.slug}">Anuncios para ${o.name}</a>`).join(' · ')}</p>
</div></section>
<section class="wrap band" style="padding-top:0"><div class="cta"><div><h2>Prueba Kickly con ${p.name}.</h2><p style="margin-top:10px">Tu primer anuncio completo es gratis.</p></div><a class="btn acc" href="${START}">Crear cuenta gratis</a></div></section>
</main>
` + foot;
}

const REGLA = (() => {
  const rows = [[20, 24, 18], [50, 60, 45], [100, 120, 90], [200, 240, 180]];
  return {
    slug: 'regla-del-20', cat: 'Precio', updated: '2026-12-03',
    title: 'La regla del 20 %: qué precio poner en Vinted y Wallapop',
    desc: 'Cómo poner precio a lo que vendes en Vinted o Wallapop: publica un 20 % por encima, deja que te oferten y cierra en tu precio. Ejemplos y tabla.',
    h1: 'La regla del 20 %: el precio que ganas negociando',
    lead: 'Si quieres cobrar 100 €, publica a 120 €. El comprador te ofertará a la baja, cerraréis en 100 € y se irá contento pensando que ha ahorrado 20 €. Tú ya contabas con ello.',
    body: `
<h2>Por qué funciona</h2>
<p>En Vinted, Wallapop o Marketplace casi nadie compra al precio publicado: se oferta. Si publicas justo al precio que quieres, la oferta te lo baja y cobras menos. Si cuentas con la oferta desde el principio, el regateo juega a tu favor.</p>
<h2>Los 4 pasos</h2>
<ol>
<li><strong>Decide con cabeza lo que quieres cobrar</strong>: mira artículos iguales ya vendidos, no los publicados, y ajusta por marca, estado y defectos.</li>
<li><strong>Publica un 20 % por encima</strong> de ese precio.</li>
<li><strong>Deja que te oferten</strong> y cierra en tu precio objetivo.</li>
<li><strong>Fija tu mínimo</strong>, un 10–15 % por debajo del objetivo, y no bajes de ahí.</li>
</ol>
<p>Hazlo en segundos con la <a href="/herramientas/calculadora-de-precio">calculadora de precio gratis</a>.</p>
<h2>Ejemplos</h2>
<div class="scroll"><table><thead><tr><th class="n">Quieres cobrar</th><th class="n">Lo publicas a</th><th class="n">Oferta típica</th><th class="n">Cerráis en</th><th class="n">Él cree que ahorra</th></tr></thead>
<tbody>${rows.map(([a, b, c]) => `<tr><td class="n">${a} €</td><td class="n">${b} €</td><td class="n">${c} €</td><td class="n">${a} €</td><td class="n">${b - a} €</td></tr>`).join('')}</tbody></table></div>
<h2>Con cabeza: el límite de la regla</h2>
<p>El 20 % de más tiene que seguir siendo un precio creíble. Si te pasas del precio de mercado, nadie oferta: simplemente pasan de largo. Por eso el punto de partida siempre es lo que se paga de verdad.</p>
<h2>Kickly lo calcula por ti</h2>
<p>Cuando generas un anuncio, Kickly te da los tres precios: a cuánto publicar, cuánto esperar cobrar y tu mínimo.</p>
<p style="margin-top:20px"><a class="btn acc" href="${START}">Probar gratis</a></p>`,
    faq: [
      ['¿Por qué publicar un 20 % por encima?', 'Porque en las webs de segunda mano casi todo el mundo oferta a la baja. Si publicas al precio que quieres, acabas cobrando menos.'],
      ['¿Funciona en todas las plataformas?', 'Funciona donde se negocia: Vinted, Wallapop, Facebook Marketplace y Milanuncios. En plataformas de precio fijo, como algunas subastas o tiendas, ajusta la estrategia.'],
      ['¿Y si nadie me hace ofertas?', 'Probablemente te has pasado del precio de mercado. Baja un 10 % tras una semana sin interesados.']
    ],
    related: ['como-vender-en-vinted', 'como-vender-en-wallapop', 'vinted-o-wallapop']
  };
})();

const ALL_GUIDES = [GUIDES[0], REGLA, ...GUIDES.slice(1)];
const G = Object.fromEntries(ALL_GUIDES.map(g => [g.slug, g]));
const relatedFor = slug => ({
  vinted: ['como-vender-en-vinted', 'fotos-para-vender', 'titulos-y-descripciones'],
  wallapop: ['como-vender-en-wallapop', 'vinted-o-wallapop', 'regla-del-20'],
  'facebook-marketplace': ['regla-del-20', 'fotos-para-vender', 'titulos-y-descripciones'],
  'vestiaire-collective': ['vender-zapatillas', 'fotos-para-vender', 'titulos-y-descripciones'],
  ebay: ['vender-zapatillas', 'titulos-y-descripciones', 'hacienda-vinted-wallapop'],
  milanuncios: ['regla-del-20', 'como-vender-en-wallapop', 'fotos-para-vender']
}[slug] || []).map(s => G[s]);

const PUBLISHED = '2026-12-03';
const card = g => `<a href="/guias/${g.slug}"><small>${esc(g.cat)}</small><b>${esc(g.h1)}</b><span>${esc(g.desc)}</span></a>`;
const toolCard = (u, cat, t, d) => `<a href="${u}"><small>${cat}</small><b>${t}</b><span>${d}</span></a>`;
const TOOLS = [
  ['/herramientas/calculadora-de-precio', 'Herramienta gratis', 'Calculadora de precio para Vinted y Wallapop', 'A cuánto publicar, cuánto cobrar y tu mínimo, con la regla del 20 %. Sin registro.'],
  ['/herramientas/generador-de-titulos', 'Herramienta gratis', 'Generador de títulos para Vinted, Wallapop y eBay', 'Escribe marca, prenda, color y talla, y copia el título para cada plataforma. Sin registro.']
];

function guidePage(g) {
  const url = '/guias/' + g.slug;
  return head({
    title: g.title, desc: g.desc, path: url, type: 'article', published: PUBLISHED,
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], ['Guías', '/guias'], [g.h1, url]])),
      ld({ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'es', mainEntityOfPage: SITE + url, image: SITE + '/og.png', datePublished: PUBLISHED, dateModified: TODAY, author: { '@type': 'Organization', name: 'Kickly', url: SITE }, publisher: ORG }),
      ld(faqLd(g.faq))]
  }) + `<main><section class="wrap band"><div class="prose">
<p class="crumbs"><a href="/">Inicio</a> / <a href="/guias">Guías</a> / ${esc(g.cat)}</p>
<h1>${esc(g.h1)}</h1>
<p class="lead" style="margin-top:18px">${esc(g.lead)}</p>
<p class="mut" style="font-size:14px;margin-top:14px">Actualizada el 3 de diciembre de 2026 · Equipo de Kickly</p>
${g.body}
<h2>Preguntas frecuentes</h2>
${faqHtml(g.faq)}
</div>
<h2 style="margin-top:56px">Sigue leyendo</h2>
<div class="cards">${g.related.map(s => card(G[s])).join('')}</div>
</section>
<section class="wrap band" style="padding-top:0"><div class="cta"><div><h2>Tu anuncio, hecho en un minuto.</h2><p style="margin-top:10px">Título, descripción y precio para seis plataformas. El primero es gratis.</p></div><a class="btn acc" href="${START}">Crear cuenta gratis</a></div></section>
</main>
` + foot;
}

function guidesHub() {
  return head({
    title: 'Guías para vender en Vinted, Wallapop y más | Kickly',
    desc: 'Guías gratis para vender de segunda mano: Vinted, Wallapop, fotos, títulos, precios, zapatillas y Hacienda. Claras, prácticas y actualizadas.',
    path: '/guias',
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], ['Guías', '/guias']])),
      ld({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Guías para vender de segunda mano', url: SITE + '/guias', inLanguage: 'es',
        hasPart: ALL_GUIDES.map(g => ({ '@type': 'Article', headline: g.h1, url: SITE + '/guias/' + g.slug })) })]
  }) + `<main><section class="wrap band">
<p class="crumbs"><a href="/">Inicio</a> / Guías</p>
<h1>Guías para vender de segunda mano</h1>
<p class="lead" style="margin-top:18px">Lo que funciona en Vinted, Wallapop y el resto: fotos, títulos, precios y lo que tienes que saber de Hacienda. Sin humo.</p>
<div class="cards">${ALL_GUIDES.map(card).join('')}</div>
<h2 style="margin-top:64px">Herramientas gratis</h2>
<div class="cards">${TOOLS.map(t => toolCard(...t)).join('')}</div>
</section></main>
` + foot;
}

function toolsHub() {
  return head({
    title: 'Herramientas gratis para vender en Vinted y Wallapop',
    desc: 'Calculadora de precio con la regla del 20 % y generador de títulos para Vinted, Wallapop, eBay y más. Gratis y sin registro.',
    path: '/herramientas',
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], ['Herramientas', '/herramientas']]))]
  }) + `<main><section class="wrap band">
<p class="crumbs"><a href="/">Inicio</a> / Herramientas</p>
<h1>Herramientas gratis para vender</h1>
<p class="lead" style="margin-top:18px">Úsalas sin registrarte. Cuando quieras el anuncio completo, con descripción y fotos, está Kickly.</p>
<div class="cards">${TOOLS.map(t => toolCard(...t)).join('')}</div>
<h2 style="margin-top:64px">Guías más leídas</h2>
<div class="cards">${['como-vender-en-vinted', 'regla-del-20', 'hacienda-vinted-wallapop'].map(s => card(G[s])).join('')}</div>
</section></main>
` + foot;
}

const toolLd = (name, url, desc) => ({ '@context': 'https://schema.org', '@type': 'WebApplication', name, url: SITE + url, description: desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'es', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: ORG });

function priceTool() {
  const url = '/herramientas/calculadora-de-precio';
  const desc = 'Calcula a cuánto publicar en Vinted o Wallapop para cobrar lo que quieres: precio de publicación, objetivo y mínimo. Gratis y sin registro.';
  const faq = [
    ['¿Cómo calcula el precio de publicación?', 'Suma un 20 % (o el margen que elijas) a lo que quieres cobrar y redondea a un precio que queda natural: al euro por debajo de 20 € y a múltiplos de 5 € por encima.'],
    ['¿Qué es el precio mínimo?', 'El precio del que no deberías bajar al negociar. Por defecto, un 12 % por debajo de tu objetivo.'],
    ['¿Y si no sé cuánto pedir?', 'Busca el mismo artículo entre los vendidos en Vinted o Wallapop y parte de ahí. Si lo compraste para revender, usa el modo «Desde lo que me costó».']
  ];
  return head({ title: 'Calculadora de precio para Vinted y Wallapop (gratis)', desc, path: url,
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], ['Herramientas', '/herramientas'], ['Calculadora de precio', url]])), ld(toolLd('Calculadora de precio para Vinted y Wallapop', url, desc)), ld(faqLd(faq))]
  }) + `<main><section class="wrap band"><div class="prose">
<p class="crumbs"><a href="/">Inicio</a> / <a href="/herramientas">Herramientas</a> / Calculadora de precio</p>
<h1>Calculadora de precio para Vinted y Wallapop</h1>
<p class="lead" style="margin-top:18px">Dinos lo que quieres cobrar y te decimos a cuánto publicarlo, para que el regateo juegue a tu favor.</p>
<form class="tool" id="calc" onsubmit="return false">
<div class="toggle" role="group" aria-label="Modo" style="margin-top:0;justify-self:start"><button type="button" class="on" data-mode="obj">Quiero cobrar…</button><button type="button" data-mode="cost">Desde lo que me costó</button></div>
<div class="grid">
<label id="lObj">Lo que quieres cobrar (€)<input id="obj" type="number" inputmode="decimal" min="1" step="0.5" value="50"></label>
<label id="lCost" hidden>Lo que te costó (€)<input id="cost" type="number" inputmode="decimal" min="0" step="0.5" value="30"></label>
<label id="lGain" hidden>Lo que quieres ganar (€)<input id="gain" type="number" inputmode="decimal" min="0" step="0.5" value="15"></label>
<label>Margen para la oferta<select id="mar"><option value="0.15">15 %</option><option value="0.2" selected>20 % (recomendado)</option><option value="0.25">25 %</option><option value="0.3">30 %</option></select></label>
<label>Tu mínimo<select id="min"><option value="0.92">8 % bajo el objetivo</option><option value="0.88" selected>12 % bajo el objetivo</option><option value="0.85">15 % bajo el objetivo</option></select></label>
</div>
<div class="res" aria-live="polite">
<div class="row hi"><div class="t"><span>Publícalo a</span></div><b id="rPub">60 €</b></div>
<div class="row"><div class="t"><span>Cuánto esperas cobrar</span></div><b id="rObj">50 €</b></div>
<div class="row"><div class="t"><span>No bajes de</span></div><b id="rMin">44 €</b></div>
<p class="mut" id="rTxt" style="font-size:15px"></p>
</div>
</form>
<h2>Cómo usar la calculadora</h2>
<ol>
<li>Busca tu artículo entre los <strong>vendidos</strong> y decide un precio realista.</li>
<li>Escríbelo en «Lo que quieres cobrar» y publica al precio que te damos.</li>
<li>Cuando te oferten, cierra cerca de tu objetivo y nunca por debajo de tu mínimo.</li>
</ol>
<p>Si revendes, el modo «Desde lo que me costó» suma la ganancia que buscas al coste. Por qué funciona, en <a href="/guias/regla-del-20">la guía de la regla del 20 %</a>.</p>
<h2>Preguntas frecuentes</h2>
${faqHtml(faq)}
<h2>¿Y el anuncio entero?</h2>
<p>Kickly te da el precio, el título y la descripción para seis plataformas a partir de tus fotos. El primero es gratis.</p>
<p style="margin-top:20px"><a class="btn acc" href="${START}">Crear mi anuncio gratis</a></p>
</div></section></main>
<script>
{
  const $ = id => document.getElementById(id);
  const round = (n) => n < 20 ? Math.ceil(n) : Math.ceil(n / 5) * 5;
  const e = n => (Math.round(n * 100) / 100).toLocaleString('es-ES') + ' €';
  let mode = 'obj';
  function calc() {
    const m = +$('mar').value, mn = +$('min').value;
    const obj = mode === 'obj' ? +$('obj').value : (+$('cost').value || 0) + (+$('gain').value || 0);
    if (!(obj > 0)) { $('rTxt').textContent = 'Escribe un precio mayor que 0.'; return; }
    const pub = round(obj * (1 + m)), min = Math.round(obj * mn * 2) / 2;
    $('rPub').textContent = e(pub); $('rObj').textContent = e(obj); $('rMin').textContent = e(min);
    $('rTxt').textContent = 'Si te ofertan ' + e(Math.round(pub * 0.8)) + ', contraoferta cerca de ' + e(obj) + '. Si ofrecen menos de ' + e(min) + ', no aceptes.';
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
    $('lObj').hidden = mode !== 'obj'; $('lCost').hidden = $('lGain').hidden = mode !== 'cost'; calc();
  }));
  ['obj', 'cost', 'gain', 'mar', 'min'].forEach(id => $(id).addEventListener('input', calc));
  calc();
}
</script>
` + foot;
}

function titleTool() {
  const url = '/herramientas/generador-de-titulos';
  const desc = 'Genera gratis títulos para Vinted, Wallapop, eBay y más: escribe marca, artículo, color y talla y copia el título adaptado a cada plataforma. Sin registro.';
  const faq = [
    ['¿Cómo debe ser un buen título para Vinted?', 'Marca, prenda, detalle, color y talla, en ese orden. Son las palabras que escribe la gente en el buscador.'],
    ['¿Por qué cambia el título según la plataforma?', 'Cada buscador funciona distinto: en Wallapop gana un título corto, en Vinted uno descriptivo con talla y en eBay uno muy completo, con un máximo de 80 caracteres.'],
    ['¿Usa inteligencia artificial?', 'No, este generador aplica las fórmulas que mejor funcionan y es gratis. Kickly, con IA, además mira tus fotos y escribe la descripción y el precio.']
  ];
  return head({ title: 'Generador de títulos para Vinted y Wallapop (gratis)', desc, path: url,
    extra: [ld(ORG), ld(crumbLd([['Inicio', '/'], ['Herramientas', '/herramientas'], ['Generador de títulos', url]])), ld(toolLd('Generador de títulos para Vinted y Wallapop', url, desc)), ld(faqLd(faq))]
  }) + `<main><section class="wrap band"><div class="prose">
<p class="crumbs"><a href="/">Inicio</a> / <a href="/herramientas">Herramientas</a> / Generador de títulos</p>
<h1>Generador de títulos para Vinted, Wallapop y eBay</h1>
<p class="lead" style="margin-top:18px">Rellena lo que sepas y copia el título adaptado a cada plataforma. Gratis y sin registro.</p>
<form class="tool" id="gen" onsubmit="return false">
<div class="grid">
<label>Artículo<input id="art" placeholder="Sudadera, zapatillas, bolso…" value="Sudadera"></label>
<label>Marca<input id="mar" placeholder="Carhartt WIP, Nike…" value="Carhartt WIP"></label>
<label>Modelo o detalle <span class="hint">lo que lo hace especial</span><input id="det" placeholder="logo bordado, Air Force 1…" value="logo bordado"></label>
<label>Color<input id="col" placeholder="gris, blanco y negro…" value="gris"></label>
<label>Talla <span class="hint">o medida / capacidad</span><input id="tal" placeholder="M, 42, 128 GB…" value="M"></label>
<label>Estado<select id="est"><option value="">Sin indicar</option><option>nuevo con etiqueta</option><option>nuevo sin etiqueta</option><option>como nuevo</option><option>muy buen estado</option><option>buen estado</option></select></label>
</div>
<div class="res" id="res" aria-live="polite"></div>
</form>
<h2>La fórmula que usamos</h2>
<p>Lo que escribiría alguien que lo busca, en orden: <strong>qué es, marca, detalle, color y talla</strong>. Sin adjetivos de relleno. Más fórmulas y una plantilla de descripción en <a href="/guias/titulos-y-descripciones">la guía de títulos y descripciones</a>.</p>
<h2>Preguntas frecuentes</h2>
${faqHtml(faq)}
<h2>¿Y la descripción?</h2>
<p>Kickly mira tus fotos y escribe el título, la descripción y el precio para cada plataforma. El primero es gratis.</p>
<p style="margin-top:20px"><a class="btn acc" href="${START}">Crear mi anuncio gratis</a></p>
</div></section></main>
<script>
{
  const $ = id => document.getElementById(id);
  const v = id => $(id).value.trim().replace(/\\s+/g, ' ');
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const j = a => cap(a.filter(Boolean).join(' '));
  const shoes = /zapatilla|deportiva|bota|sneaker|zapato/i;
  const P = [
    ['Vinted', d => j(shoes.test(d.art) ? [d.mar, d.det, d.col, d.tal] : [d.art, d.mar, d.det, d.col, d.tal]), 0],
    ['Wallapop', d => j([d.art, d.mar, d.det, d.tal]), 0],
    ['eBay', d => j([d.mar, d.det, d.art, d.col, d.tal ? 'talla ' + d.tal : '', d.est]), 80],
    ['Vestiaire Collective', d => j([d.mar, d.art, d.det, d.col]), 0],
    ['Facebook Marketplace', d => j([d.art, d.mar, d.det, d.est]), 0],
    ['Milanuncios', d => j([d.art, d.mar, d.det, d.col, d.tal, d.est]), 0]
  ];
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function run() {
    const lo = x => x ? x[0].toLowerCase() + x.slice(1) : x;
    const d = { art: lo(v('art')), mar: v('mar'), det: v('det'), col: v('col'), tal: v('tal'), est: $('est').value };
    if (!d.art && !d.mar) { $('res').innerHTML = '<p class="mut">Escribe al menos el artículo o la marca.</p>'; return; }
    $('res').innerHTML = P.map(([n, f, max], i) => {
      const t = f(d);
      const warn = max && t.length > max ? '<span class="warn">Pasa de ' + max + ' caracteres: acórtalo.</span>' : '';
      return '<div class="row' + (i === 0 ? ' hi' : '') + '"><div class="t"><span>' + n + ' · ' + t.length + ' caracteres</span><p>' + esc(t) + '</p>' + warn + '</div><button type="button" data-t="' + esc(t) + '">Copiar</button></div>';
    }).join('');
  }
  $('res').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-t]'); if (!b) return;
    navigator.clipboard?.writeText(b.dataset.t).then(() => { b.textContent = 'Copiado'; setTimeout(() => b.textContent = 'Copiar', 1400); });
  });
  ['art', 'mar', 'det', 'col', 'tal', 'est'].forEach(id => $(id).addEventListener('input', run));
  run();
}
</script>
` + foot;
}

function simple(path, title, desc, body, robots) {
  return head({ title, desc, path, extra: robots ? ['<meta name="robots" content="noindex">'] : [] }).replace('<meta name="robots" content="index,follow,max-image-preview:large">\n', '') + `<main><section class="wrap band"><div class="prose">${body}</div></section></main>\n` + foot;
}

const pages = {
  'index.html': home(),
  'guias.html': guidesHub(),
  'herramientas.html': toolsHub(),
  'herramientas/calculadora-de-precio.html': priceTool(),
  'herramientas/generador-de-titulos.html': titleTool(),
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
<h2>Qué datos tratamos</h2><ul><li>Datos de cuenta: email y contraseña cifrada.</li><li>Datos de pago: los gestiona el proveedor de pagos; Kickly no guarda números de tarjeta.</li><li>Contenido que generas: los datos del artículo, los textos generados y las ventas que marques se guardan en tu historial hasta que los quites. Las fotos se envían a la IA para redactar el anuncio, pero no se guardan.</li><li>Precios de venta: cuando marcas un artículo como vendido, su precio puede usarse de forma agregada y anónima (nunca menos de 3 ventas juntas, sin tu nombre ni tu email) para orientar el precio de artículos parecidos de otros usuarios.</li></ul>
<h2>Para qué</h2><p>Prestar el servicio, gestionar tu suscripción y enviarte avisos de tu cuenta.</p>
<h2>Fotos</h2><p>Las mejoras de luz, color y recorte se hacen en tu dispositivo. Solo se envían a nuestro proveedor de IA las imágenes necesarias para redactar el anuncio.</p>
<h2>Proveedores</h2><ul><li>Vercel: alojamiento de la web.</li><li>Supabase: cuentas de usuario y base de datos.</li><li>Stripe: cobro de las suscripciones.</li><li>Anthropic: inteligencia artificial que redacta los anuncios.</li></ul>
<h2>Tus derechos</h2><p>Puedes acceder, rectificar o borrar tus datos escribiendo a [TU EMAIL]. También puedes reclamar ante la Agencia Española de Protección de Datos.</p>
<p style="margin-top:24px"><em>Este texto es una base. Revísalo con un profesional antes de lanzar.</em></p>`, true),
  '404.html': simple('/404', 'Página no encontrada · Kickly', 'Esta página no existe.',
    `<h1>Esta página no existe.</h1><p class="lead" style="margin-top:18px">Puede que la hayamos movido.</p><p style="margin-top:24px"><a class="btn acc" href="/">Ir al inicio</a></p>`, true)
};
for (const p of PLATFORMS) pages[p.slug + '.html'] = platform(p);
for (const g of ALL_GUIDES) pages['guias/' + g.slug + '.html'] = guidePage(g);

for (const [f, html] of Object.entries(pages)) {
  const out = join(ROOT, f); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
}

const urls = ['/', ...PLATFORMS.map(p => '/' + p.slug), '/guias', ...ALL_GUIDES.map(g => '/guias/' + g.slug), '/herramientas', ...TOOLS.map(t => t[0])];
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u === '/' ? '/' : u}</loc><lastmod>${TODAY}</lastmod><priority>${u === '/' ? '1.0' : u.split('/').length > 2 ? '0.7' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /app\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('Páginas generadas:', Object.keys(pages).length);
