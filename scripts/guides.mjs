// Contenido de las guías de kickly.app. Lo usa scripts/build.mjs.
// Cada guía: slug, title (≤60), desc (≤155), h1, lead, body (HTML), faq, related, updated.

const cta = (txt = 'Crear mi anuncio gratis') => `<p style="margin-top:22px"><a class="btn acc" href="/app">${txt}</a></p>`;
const tip = html => `<div class="note">${html}</div>`;

export const GUIDES = [
  {
    slug: 'como-vender-en-vinted',
    cat: 'Vinted',
    title: 'Cómo vender en Vinted: guía paso a paso (2026)',
    desc: 'Todo para vender en Vinted: fotos que cumplen las normas, título que sale en el buscador, descripción, precio con margen y envío. Paso a paso y sin rodeos.',
    h1: 'Cómo vender en Vinted, paso a paso',
    lead: 'Vinted premia a quien hace bien lo básico: una primera foto clara, un título con las palabras que la gente busca, una descripción honesta y un precio que deja sitio a la oferta. Esta guía te lleva por cada paso.',
    body: `
<h2>Antes de empezar: qué se vende bien en Vinted</h2>
<p>Vinted nació para la ropa y sigue siendo su fuerte: prendas de marca conocida, zapatillas, bolsos, ropa de niño y básicos en buen estado. También hay sección de hogar, electrónica y entretenimiento, pero donde más rápido rota el stock es en moda.</p>
<p>Completa tu perfil con foto y una línea sobre ti. Un perfil vacío genera desconfianza y las primeras valoraciones cuestan más.</p>

<h2>Paso 1. Las fotos</h2>
<p>Vinted permite <strong>hasta 20 fotos por artículo</strong>. Sus normas piden que sean tuyas, nítidas y hechas para el anuncio, y que la primera muestre el artículo entero. Hay un detalle que mucha gente no sabe: <strong>las normas del catálogo de Vinted no permiten editar las imágenes</strong>. Nada de filtros, fondos falsos ni retoques: el truco está en hacer bien la foto desde el principio.</p>
<ul>
<li>Primera foto: la prenda entera, estirada, de frente y con luz de día.</li>
<li>Después: espalda, etiqueta de marca, etiqueta de talla y composición, detalles y cualquier defecto.</li>
<li>Si es una marca conocida, fotos de cerca de logos y etiquetas para demostrar que es auténtica.</li>
</ul>
<p>Más detalle en la guía de <a href="/guias/fotos-para-vender">cómo hacer fotos que venden</a>.</p>

<h2>Paso 2. El título</h2>
<p>El buscador de Vinted lee el título. Usa la fórmula <strong>marca + prenda + detalle + color + talla</strong>: «Sudadera Carhartt WIP logo bordado gris M». Sin adjetivos de relleno («preciosa», «increíble»), que nadie busca.</p>
<p>¿Sin ideas? Prueba el <a href="/herramientas/generador-de-titulos">generador de títulos gratis</a>.</p>

<h2>Paso 3. La descripción</h2>
<p>Las normas de Vinted obligan a indicar el estado real y cualquier defecto. Además de cumplir, te ahorra devoluciones y malas valoraciones. Incluye:</p>
<ul>
<li>Estado real, con los defectos dichos claramente.</li>
<li>Talla y cómo queda (si talla grande o pequeña).</li>
<li>Medidas: de axila a axila y largo total. Es lo que más se pregunta.</li>
<li>Material, si lo sabes por la etiqueta.</li>
</ul>
<p>Lo que no puedes poner: enlaces o referencias a otras webs, marcas que no son las del artículo, frases tipo «inspirado en…» ni dudas sobre si es original. Tienes plantillas en la guía de <a href="/guias/titulos-y-descripciones">títulos y descripciones</a>.</p>

<h2>Paso 4. Categoría, marca, talla y estado</h2>
<p>Rellena todos los campos. Muchos compradores filtran por talla y marca: si el campo está vacío, tu anuncio no aparece en esa búsqueda.</p>

<h2>Paso 5. El precio</h2>
<p>Busca el mismo artículo y fíjate en los que ya se han vendido, no en los que llevan meses publicados. Decide lo que quieres cobrar y <strong>publica un 20 % por encima</strong>: en Vinted casi todo el mundo oferta. Es <a href="/guias/regla-del-20">la regla del 20 %</a> y puedes aplicarla con la <a href="/herramientas/calculadora-de-precio">calculadora de precio</a>.</p>
<p>Como vendedor no pagas comisión por vender: la tarifa de Protección al comprador la paga quien compra. Las tarifas pueden cambiar, así que revísalas en la app antes de fijar precios muy ajustados.</p>

<h2>Paso 6. El envío</h2>
<p>Elige bien el tamaño del paquete: si te quedas corto, el envío puede dar problemas. Embala limpio, con la prenda doblada y protegida, y envía cuanto antes. Enviar rápido es lo que más mejora tus valoraciones.</p>

<h2>Después de publicar</h2>
<ul>
<li><strong>Responde rápido</strong> a mensajes y ofertas.</li>
<li><strong>Sin interés en una semana:</strong> baja un 10 % o mejora la primera foto.</li>
<li><strong>Lotes:</strong> ofrece descuento por comprar varias prendas. Si publicas un lote, dilo en el título.</li>
</ul>

<h2>Lo que puede costarte la cuenta</h2>
<ul>
<li><strong>Falsificaciones:</strong> Vinted las prohíbe y puede eliminar anuncios y tomar medidas legales.</li>
<li><strong>Apps o bots que publican por ti:</strong> pueden acabar en bloqueo. Kickly nunca toca tu cuenta: te deja el anuncio listo y lo publicas tú.</li>
<li><strong>Sacar la venta fuera de Vinted</strong> (pagos por Bizum o transferencia): pierdes la protección y te expones a estafas.</li>
</ul>
<p>Si vendes mucho, lee también <a href="/guias/hacienda-vinted-wallapop">qué pasa con Hacienda</a>.</p>
${cta('Crear mi anuncio de Vinted gratis')}`,
    faq: [
      ['¿Vinted cobra comisión al vendedor?', 'No por vender: la tarifa de Protección al comprador la paga el comprador. Puedes pagar extras opcionales, como destacar artículos. Revisa las tarifas actuales en la app.'],
      ['¿Cuántas fotos puedo subir en Vinted?', 'Hasta 20 por artículo. La primera debe mostrar el artículo entero.'],
      ['¿Puedo editar las fotos para Vinted?', 'No. Las normas del catálogo de Vinted dicen que las fotos deben mostrar el artículo tal y como es y que no se permite editarlas. Haz buena foto desde el principio: luz de día y fondo limpio.'],
      ['¿Cuánto tarda en venderse algo en Vinted?', 'Depende de la marca, la talla y el precio. Con buenas fotos y precio de mercado, lo habitual es recibir interés en pocos días. Sin interés en una semana, revisa precio y primera foto.']
    ],
    related: ['fotos-para-vender', 'titulos-y-descripciones', 'regla-del-20', 'vinted-o-wallapop']
  },

  {
    slug: 'fotos-para-vender',
    cat: 'Fotos',
    title: 'Fotos para Vinted y Wallapop: cómo hacerlas para vender',
    desc: 'Cómo hacer fotos de segunda mano que venden con el móvil: luz, fondo, ángulos y orden. Y qué retoques permiten Vinted y Wallapop (y cuáles no).',
    h1: 'Fotos que venden en Vinted y Wallapop',
    lead: 'La primera foto decide si alguien entra en tu anuncio. No necesitas cámara ni estudio: necesitas luz de día, un fondo limpio y saber qué enseñar. Y conocer las normas de cada plataforma sobre retoques.',
    body: `
<h2>Qué permite cada plataforma</h2>
<div class="scroll"><table><thead><tr><th>Plataforma</th><th>Retoques</th><th>Lo que exige</th></tr></thead><tbody>
<tr><td>Vinted</td><td><strong>No permite editar las imágenes</strong></td><td>Fotos propias, nítidas, hechas para el anuncio. Hasta 20. La primera, con el artículo entero. Sin fotos de archivo ni marcas de agua.</td></tr>
<tr><td>Wallapop</td><td>Retoques que no cambien el artículo</td><td>Las imágenes deben corresponder al producto real. Sin fotos de stock ni de proveedores.</td></tr>
<tr><td>Resto (eBay, Vestiaire, Marketplace, Milanuncios)</td><td>Revisa sus normas</td><td>Regla segura: la foto tiene que mostrar exactamente lo que recibe el comprador.</td></tr>
</tbody></table></div>
${tip('<strong>Resumen:</strong> para Vinted, haz la foto bien y súbela tal cual. Para el resto, puedes corregir luz o recortar, pero nunca esconder defectos ni cambiar el color real.')}

<h2>La luz</h2>
<p>Luz natural, cerca de una ventana y sin sol directo. Es lo que más diferencia una foto profesional de una mala. Apaga las luces del techo, que tiñen de amarillo, y no uses flash: aplana la prenda y quema los colores.</p>

<h2>El fondo</h2>
<p>Una pared blanca o clara, una puerta lisa o una sábana bien estirada. Nada de camas deshechas, suelos con cosas ni espejos con la habitación detrás. El fondo limpio hace que el artículo parezca más cuidado y más caro.</p>

<h2>Cómo colocar cada cosa</h2>
<h3>Ropa</h3>
<p>Colgada en una percha contra la pared o estirada en el suelo, fotografiada desde arriba. Sin arrugas: un minuto de plancha se nota en el precio. Si la llevas puesta, sin cara ni reflejos de la casa.</p>
<h3>Zapatillas</h3>
<p>Lateral exterior, lateral interior, puntera, talón, suela, vista desde arriba, etiqueta interior con la talla y la caja si la tienes. Límpialas antes: la suela y las costuras son lo primero que mira un comprador.</p>
<h3>Electrónica</h3>
<p>Encendida y funcionando, con la pantalla visible. Accesorios incluidos, número de modelo y cualquier golpe o arañazo.</p>

<h2>El orden de las fotos</h2>
<ol>
<li>El artículo entero, de frente. Es la que sale en el buscador.</li>
<li>La espalda o el otro lado.</li>
<li>Etiqueta de marca y de talla.</li>
<li>Detalles que suben el valor: logos, tejido, accesorios.</li>
<li>Los defectos, de cerca. Mejor que los veas tú antes que el comprador.</li>
</ol>

<h2>Errores que bajan el precio</h2>
<ul>
<li>Fotos oscuras, movidas o con zoom digital.</li>
<li>Collages en una sola foto (Vinted no los permite).</li>
<li>Fotos sacadas de internet: prohibidas y generan desconfianza.</li>
<li>Esconder un defecto: acaba en devolución y mala valoración.</li>
</ul>

<h2>Cómo te ayuda Kickly</h2>
<p>Kickly mira tus fotos para escribir el título y la descripción, y te avisa de lo que conviene enseñar. Para las plataformas que lo permiten, corrige luz, color y recorte en tu móvil, sin subir nada a ningún servidor. Para Vinted, te recuerda usar tus fotos originales.</p>
${cta()}`,
    faq: [
      ['¿Se pueden usar fotos editadas en Vinted?', 'No. Las normas del catálogo de Vinted dicen que no se permite editar las imágenes. Tienen que ser tuyas, nítidas y mostrar el artículo tal y como es.'],
      ['¿Puedo quitar el fondo de la foto en Wallapop?', 'Wallapop exige que la imagen corresponda al producto real. Quitar el fondo sin tocar el artículo suele ser aceptable, pero nunca cambies colores ni escondas defectos.'],
      ['¿Qué móvil necesito para hacer buenas fotos?', 'Cualquiera reciente sirve. Importa mucho más la luz natural y el fondo limpio que la cámara.']
    ],
    related: ['como-vender-en-vinted', 'como-vender-en-wallapop', 'titulos-y-descripciones']
  },

  {
    slug: 'titulos-y-descripciones',
    cat: 'Textos',
    title: 'Títulos y descripciones para Vinted y Wallapop: plantillas',
    desc: 'Fórmulas de título por categoría y una plantilla de descripción para copiar. Qué palabras usar para salir en el buscador y qué frases prohíben las normas.',
    h1: 'Títulos y descripciones que salen en el buscador',
    lead: 'El título es lo que la gente escribe en el buscador. La descripción es lo que decide la compra. Aquí tienes fórmulas por categoría y una plantilla lista para copiar.',
    body: `
<h2>La regla del título</h2>
<p>Escribe lo que escribiría alguien que busca tu artículo, en ese orden: <strong>qué es, de qué marca, qué lo hace especial, color y talla</strong>. Los adjetivos («precioso», «chulísimo») ocupan sitio y nadie los busca.</p>

<h2>Fórmulas por categoría</h2>
<div class="scroll"><table><thead><tr><th>Categoría</th><th>Fórmula</th><th>Ejemplo</th></tr></thead><tbody>
<tr><td>Ropa</td><td>Prenda + marca + detalle + color + talla</td><td>Chaqueta vaquera Levi's Trucker azul claro L</td></tr>
<tr><td>Zapatillas</td><td>Marca + modelo + color + talla EU</td><td>Nike Air Force 1 '07 blancas 42,5</td></tr>
<tr><td>Bolsos</td><td>Marca + modelo + material + color</td><td>Bolso Michael Kors Jet Set piel negro</td></tr>
<tr><td>Electrónica</td><td>Marca + modelo + capacidad + estado</td><td>iPhone 13 128 GB azul batería 89 %</td></tr>
<tr><td>Hogar</td><td>Qué es + marca + medida + color</td><td>Lámpara de pie IKEA Hektar 180 cm gris</td></tr>
</tbody></table></div>
<p>Puedes generarlos al momento con el <a href="/herramientas/generador-de-titulos">generador de títulos gratis</a>, que los adapta a cada plataforma.</p>

<h2>Plantilla de descripción</h2>
<p>Cópiala y rellena los huecos:</p>
<pre class="tpl">[Qué es] de [marca], talla [talla]. [Cómo queda: normal / grande / pequeño].

Estado: [nuevo con etiqueta / como nuevo / muy bueno / bueno].
[Defectos, si los hay: dónde y cómo se ven en las fotos].

Medidas: axila a axila [X] cm · largo [X] cm.
Material: [según etiqueta].

Envío en 24 h. Acepto ofertas razonables.</pre>

<h2>Palabras que ayudan</h2>
<ul>
<li><strong>El modelo exacto</strong> si lo tiene (Trucker, Air Force 1, 501).</li>
<li><strong>El estilo</strong>, si es real: vintage, oversize, Y2K, años 90.</li>
<li><strong>El estado con palabras estándar</strong>: «nuevo con etiqueta», «como nuevo».</li>
</ul>

<h2>Lo que no debes poner</h2>
<p>Las normas de Vinted prohíben usar marcas que no son las del artículo (en el título, la descripción o los hashtags), las frases tipo «inspirado en [marca]», las referencias a otras webs y los comentarios del estilo «no sé si es original». Además de saltarte las normas, esas frases hunden la confianza.</p>

<h2>Cada plataforma, su tono</h2>
<ul>
<li><a href="/vinted">Vinted</a>: título largo y descriptivo, con talla. Descripción con medidas.</li>
<li><a href="/wallapop">Wallapop</a>: título corto y directo; en la descripción, si haces envío o entrega en mano.</li>
<li><a href="/ebay">eBay</a>: título muy completo con modelo y referencias, porque el buscador es más técnico.</li>
<li><a href="/vestiaire-collective">Vestiaire Collective</a>: tono cuidado, detalle de materiales y autenticidad.</li>
</ul>
<p>Kickly escribe una versión para cada una a partir de tus fotos.</p>
${cta()}`,
    faq: [
      ['¿Cuántas palabras debe tener el título?', 'Las suficientes para incluir qué es, marca, detalle, color y talla. Normalmente entre 5 y 10 palabras.'],
      ['¿Sirven los hashtags en Vinted?', 'Pueden ayudar si describen el artículo. Nunca uses hashtags de marcas que no son la tuya: va contra las normas.'],
      ['¿Debo poner las medidas?', 'Sí. Es la pregunta más repetida y evita devoluciones por talla.']
    ],
    related: ['como-vender-en-vinted', 'fotos-para-vender', 'regla-del-20']
  },

  {
    slug: 'como-vender-en-wallapop',
    cat: 'Wallapop',
    title: 'Cómo vender en Wallapop rápido y sin estafas (2026)',
    desc: 'Guía para vender en Wallapop: fotos, título, descripción, precio con margen para el regateo, envío o entrega en mano y cómo evitar las estafas más comunes.',
    h1: 'Cómo vender en Wallapop rápido y seguro',
    lead: 'Wallapop sirve para casi todo: ropa, móviles, muebles, deporte o coleccionismo. Se regatea mucho y se compra cerca, así que gana el anuncio que responde a las preguntas antes de que te las hagan.',
    body: `
<h2>Paso 1. Perfil y fotos</h2>
<p>Pon foto de perfil y rellena tus datos: un perfil completo y con valoraciones vende más. Para las fotos, luz de día, fondo limpio y el artículo entero en la primera. Las imágenes tienen que corresponder al producto real: nada de fotos de catálogo. Más en <a href="/guias/fotos-para-vender">fotos que venden</a>.</p>

<h2>Paso 2. Título corto y claro</h2>
<p>En Wallapop funciona mejor un título directo: qué es, marca y modelo. «Bicicleta Orbea Alma H50 talla M». El resto va en la descripción.</p>

<h2>Paso 3. Descripción que ahorra mensajes</h2>
<ul>
<li>Estado real y defectos.</li>
<li>Qué incluye (cargador, caja, factura, accesorios).</li>
<li>Por qué lo vendes, si ayuda a dar confianza.</li>
<li>Si haces envío, entrega en mano o las dos, y por qué zona.</li>
</ul>

<h2>Paso 4. Precio con margen para el regateo</h2>
<p>En Wallapop el regateo es casi seguro. Mira lo que piden por artículos iguales, decide lo que quieres cobrar y publica por encima. Con <a href="/guias/regla-del-20">la regla del 20 %</a> sabes a cuánto publicar y de cuánto no bajar. Pruébalo en la <a href="/herramientas/calculadora-de-precio">calculadora de precio</a>.</p>

<h2>Paso 5. Envío o en mano</h2>
<p>Con los envíos de Wallapop, el pago queda protegido hasta que el comprador confirma que todo está bien, y el envío lo paga el comprador. La entrega en mano es directa, pero queda fuera de esa protección. Las condiciones pueden cambiar: revísalas en la app.</p>

<h2>Cómo evitar las estafas</h2>
<ul>
<li><strong>No salgas de la app</strong> para hablar ni para cobrar. Ni WhatsApp, ni correo, ni enlaces de pago.</li>
<li><strong>Desconfía de los enlaces</strong> que te mandan para «recibir el dinero»: Wallapop nunca te pide tus datos de tarjeta para cobrar.</li>
<li><strong>En mano:</strong> en un sitio público y comprueba el pago antes de entregar.</li>
<li><strong>Si te mete prisa</strong> o te ofrece más de lo que pides, para y revisa.</li>
</ul>

<h2>Trucos para vender antes</h2>
<ul>
<li>Responde rápido: los compradores escriben a varios a la vez.</li>
<li>Renueva el anuncio con una foto nueva si lleva días sin mensajes.</li>
<li>Publica el mismo artículo en otras plataformas, adaptando el texto (sin duplicarlo dentro de Wallapop).</li>
</ul>
${cta('Crear mi anuncio de Wallapop gratis')}`,
    faq: [
      ['¿Wallapop cobra por vender?', 'Publicar es gratis. En los envíos gestionados por Wallapop, el comprador paga el envío y la protección. Hay extras opcionales para destacar anuncios. Las condiciones pueden cambiar, revísalas en la app.'],
      ['¿Es mejor envío o entrega en mano?', 'El envío por la app protege el pago y llega a toda España. La entrega en mano es más rápida para artículos grandes, pero queda fuera de la protección.'],
      ['¿Cómo sé si un comprador es una estafa?', 'Si te pide salir de la app, te manda un enlace para cobrar o te pide datos de tu tarjeta, es una estafa. Cobra siempre dentro de Wallapop.']
    ],
    related: ['vinted-o-wallapop', 'fotos-para-vender', 'regla-del-20']
  },

  {
    slug: 'vinted-o-wallapop',
    cat: 'Comparativa',
    title: 'Vinted o Wallapop: dónde vender cada cosa (2026)',
    desc: 'Comparativa de Vinted y Wallapop para vender: qué se vende mejor en cada una, cómo se negocia, envíos, quién paga y cuándo te conviene publicar en las dos.',
    h1: 'Vinted o Wallapop: dónde vender cada cosa',
    lead: 'No compiten por lo mismo. Vinted es moda y llega a compradores de media Europa. Wallapop es de todo y muy local. Lo inteligente suele ser publicar en las dos, cada una con su anuncio.',
    body: `
<h2>Comparativa rápida</h2>
<div class="scroll"><table><thead><tr><th></th><th>Vinted</th><th>Wallapop</th></tr></thead><tbody>
<tr><td>Qué vende mejor</td><td>Ropa, zapatillas, bolsos, ropa de niño</td><td>De todo: electrónica, muebles, deporte, motor, coleccionismo</td></tr>
<tr><td>Cómo se compra</td><td>Con envío, desde la app</td><td>Envío o en mano, mucho por cercanía</td></tr>
<tr><td>Negociación</td><td>Ofertas desde la app</td><td>Regateo por chat, muy habitual</td></tr>
<tr><td>Quién paga la protección</td><td>El comprador</td><td>El comprador, en los envíos de la app</td></tr>
<tr><td>Fotos</td><td>Sin editar, hasta 20</td><td>Deben corresponder al producto real</td></tr>
<tr><td>Título que funciona</td><td>Largo: marca, prenda, color, talla</td><td>Corto: qué es, marca, modelo</td></tr>
</tbody></table></div>
<p>Las tarifas y condiciones cambian con el tiempo. Revisa las actuales en cada app antes de vender algo caro.</p>

<h2>Cuándo elegir Vinted</h2>
<p>Si vendes ropa o calzado, Vinted suele ser la primera opción: el comprador entra a buscar moda, filtra por talla y marca, y compra con envío sin quedar.</p>

<h2>Cuándo elegir Wallapop</h2>
<p>Para todo lo que no es ropa, y para artículos grandes o pesados que es mejor entregar en mano. También para ropa de mucho valor que el comprador quiere ver antes.</p>

<h2>Publicar en las dos</h2>
<p>Puedes anunciar el mismo artículo en Vinted y en Wallapop, pero no copies el anuncio tal cual: el título y el tono cambian. Cuando se venda en una, <strong>retíralo enseguida de la otra</strong> para no vender dos veces lo mismo.</p>
<p>Kickly te da el anuncio adaptado a <a href="/vinted">Vinted</a>, <a href="/wallapop">Wallapop</a> y otras cuatro plataformas a la vez. Lo publicas tú, sin riesgo para tus cuentas.</p>
${cta()}`,
    faq: [
      ['¿Dónde se vende más rápido la ropa, en Vinted o en Wallapop?', 'En general en Vinted, porque su público entra a buscar moda y compra con envío. Para ropa cara que el comprador quiere ver, Wallapop en mano también funciona.'],
      ['¿Puedo publicar lo mismo en Vinted y Wallapop?', 'Sí. Adapta el texto a cada una y retira el anuncio de la otra en cuanto vendas.'],
      ['¿Cuál cobra menos al vendedor?', 'En las dos, publicar es gratis y la protección la paga el comprador. Revisa las tarifas actuales en cada app.']
    ],
    related: ['como-vender-en-vinted', 'como-vender-en-wallapop', 'hacienda-vinted-wallapop']
  },

  {
    slug: 'hacienda-vinted-wallapop',
    cat: 'Impuestos',
    title: 'Hacienda, Vinted y Wallapop: cuándo tienes que declarar',
    desc: 'Qué es la DAC7, cuándo Vinted y Wallapop informan a Hacienda (30 ventas o 2.000 € al año) y cuándo tienes que pagar de verdad. Explicado sin tecnicismos.',
    h1: 'Hacienda, Vinted y Wallapop: qué tienes que saber',
    lead: 'Que la plataforma informe a Hacienda no significa que tengas que pagar. Depende de si ganas dinero con la venta y de si lo haces como particular o como negocio.',
    body: `
<p class="mut"><em>Información general, actualizada en diciembre de 2026. No es asesoramiento fiscal: para tu caso concreto, consulta con un asesor.</em></p>

<h2>Qué es la DAC7</h2>
<p>Es una directiva europea que, desde enero de 2024, obliga a plataformas como Vinted, Wallapop o eBay a recopilar datos de algunos vendedores y enviarlos a Hacienda.</p>

<h2>Cuándo informan de ti</h2>
<p>Quedas fuera solo si en el año cumples <strong>las dos condiciones a la vez</strong>: menos de 30 ventas y no más de 2.000 € cobrados. Es decir, <strong>la plataforma informa si llegas a 30 ventas, aunque sean de pocos euros, o si pasas de 2.000 €</strong>, aunque sea con una sola venta.</p>
<p>Si superas el umbral, la plataforma te pedirá tus datos fiscales (como el NIF). Si no los das en el plazo que te indiquen, pueden bloquear tu cuenta.</p>

<h2>Informar no es pagar</h2>
<p>Lo que se paga en la renta es la <strong>ganancia</strong>, no lo que cobras. Si vendes tu ropa usada por menos de lo que te costó, no hay ganancia y no tienes que pagar IRPF por esa venta, aunque la plataforma haya informado de ti.</p>
<p>Si vendes algo por más de lo que pagaste (por ejemplo, unas zapatillas de edición limitada), la diferencia es una ganancia patrimonial y va a la declaración de la renta.</p>

<h2>Si compras para revender</h2>
<p>Comprar artículos para venderlos más caros de forma habitual ya no es vaciar el armario: es una actividad económica. En ese caso lo normal es darse de alta como autónomo y declarar los ingresos como negocio, con lo que eso implica en impuestos y obligaciones. Si estás empezando a revender, habla con un asesor antes de que el volumen crezca.</p>

<h2>Qué te conviene hacer</h2>
<ul>
<li><strong>Guarda los tickets</strong> de lo que compras: demuestran a cuánto lo compraste.</li>
<li><strong>Apunta tus ventas</strong>: fecha, artículo, precio de compra y de venta.</li>
<li><strong>Revisa el borrador de la renta</strong>: puede incluir datos de estas plataformas.</li>
<li><strong>Si revendes con regularidad</strong>, consulta con un asesor.</li>
</ul>
${cta('Probar Kickly gratis')}`,
    faq: [
      ['¿A partir de cuántas ventas informa Vinted o Wallapop a Hacienda?', 'Si en el año llegas a 30 ventas o cobras más de 2.000 €, basta con una de las dos. Solo quedas fuera si haces menos de 30 ventas y no pasas de 2.000 €.'],
      ['¿Tengo que pagar impuestos por vender mi ropa usada?', 'Normalmente no, si la vendes por menos de lo que te costó: no hay ganancia. Que la plataforma informe a Hacienda no significa que debas pagar.'],
      ['¿Y si compro cosas para revenderlas?', 'Si lo haces de forma habitual, es una actividad económica y lo normal es darse de alta como autónomo. Consulta tu caso con un asesor.']
    ],
    related: ['vinted-o-wallapop', 'como-vender-en-vinted', 'vender-zapatillas']
  },

  {
    slug: 'vender-zapatillas',
    cat: 'Zapatillas',
    title: 'Cómo vender zapatillas de segunda mano (y que te crean)',
    desc: 'Guía para vender zapatillas usadas o nuevas en Vinted, Wallapop, eBay o Vestiaire: fotos que demuestran que son originales, título con talla, precio y envío.',
    h1: 'Cómo vender zapatillas de segunda mano',
    lead: 'En zapatillas, el comprador tiene una duda antes que ninguna otra: ¿son originales? Un buen anuncio la resuelve con fotos y datos antes de que pregunte.',
    body: `
<h2>Dónde venderlas</h2>
<ul>
<li><a href="/vinted">Vinted</a>: el sitio con más compradores de zapatillas de uso diario y modelos populares.</li>
<li><a href="/wallapop">Wallapop</a>: bueno para venta local y modelos caros que el comprador quiere ver.</li>
<li><a href="/ebay">eBay</a>: buen alcance para modelos de colección.</li>
<li><a href="/vestiaire-collective">Vestiaire Collective</a>: para firmas de lujo y diseñador.</li>
</ul>

<h2>Las fotos que demuestran que son originales</h2>
<ol>
<li>Par completo, lateral exterior. Es la primera foto.</li>
<li>Lateral interior, puntera y talón.</li>
<li>Suela, con su desgaste real.</li>
<li>Etiqueta interior con talla y código de producto.</li>
<li>Plantilla y logos de cerca.</li>
<li>Caja con su etiqueta, si la tienes.</li>
<li>Ticket o prueba de compra, si la tienes (tapa tus datos personales).</li>
</ol>
<p>Límpialas antes: suela, entresuela y cordones. Unas zapatillas limpias se venden antes y más caras. Recuerda que en Vinted las fotos no se pueden editar: <a href="/guias/fotos-para-vender">cómo hacerlas bien</a>.</p>

<h2>El título</h2>
<p><strong>Marca + modelo + color + talla EU</strong>, y la talla US si la conoces. Ejemplo: «Nike Dunk Low Panda blancas negras 43 (US 9,5)». Pon el nombre de la colorway, que es lo que buscan los aficionados.</p>

<h2>La descripción</h2>
<ul>
<li>Talla y si tallan grande o pequeño.</li>
<li>Uso real: «puestas 5 veces», «suela con desgaste en el talón».</li>
<li>Qué incluye: caja, cordones extra, ticket.</li>
</ul>

<h2>El precio</h2>
<p>Busca el mismo modelo, color y talla entre los vendidos. Las tallas muy comunes y muy raras cambian el precio. Aplica <a href="/guias/regla-del-20">la regla del 20 %</a> si vas a negociar.</p>

<h2>El envío</h2>
<p>Dentro de su caja y la caja dentro de otra, o bien envueltas para que no se doblen. Una caja aplastada resta valor en modelos de colección.</p>

<h2>Nunca vendas falsificaciones</h2>
<p>Vender réplicas o falsificaciones está prohibido en Vinted, Wallapop y el resto de plataformas, te cierra la cuenta y puede tener consecuencias legales. Si no estás seguro de que son originales, no las vendas como tales.</p>
${cta('Crear mi anuncio de zapatillas gratis')}`,
    faq: [
      ['¿Qué fotos piden para saber si unas zapatillas son originales?', 'Etiqueta interior con talla y código, plantilla, logos de cerca, suela, caja y prueba de compra si la tienes.'],
      ['¿Dónde se venden mejor las zapatillas usadas?', 'En Vinted para modelos populares; en eBay o Vestiaire Collective para colección y lujo; en Wallapop si quieres vender en mano.'],
      ['¿Se pueden vender réplicas en Vinted?', 'No. Vinted prohíbe las falsificaciones e imitaciones y puede eliminar el anuncio y tomar medidas legales.']
    ],
    related: ['fotos-para-vender', 'titulos-y-descripciones', 'hacienda-vinted-wallapop']
  }
];
