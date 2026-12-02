// Los datos del deck Natura × BIG (v2, 2/12/2026). Es el único archivo que hay que tocar para cambiar contenido.
// TODO el contenido sale del deck «Natura x BIG» del equipo (../materiales/base-original/datos.js e index.html):
// la misma idea y los mismos textos, acortados y ordenados con el sistema de Dean & Dennys v6 (BIG es management de
// talentos: sin proceso, sin proyectos propios, sin pauta ni vía pública). De la v1 «Te lo recomiendo» solo quedan
// los elementos visuales y el 3D (la revista, los productos, el círculo, el teléfono), nada de su texto.
// Seguidores: roster.bigagency.com.ar, noviembre de 2026. Las afinidades creador-línea son una propuesta de BIG.

export const MARCA = {
  nombre: 'Natura',
  // La estética de Natura Argentina: el papel, el naranja de la marca en formas grandes, el durazno de su web y el
  // marrón casi negro de su tinta. El naranja nunca es el acento de la interfaz: el acento es el durazno.
  estetica: {
    fondo: '#fff5ee',
    primario: '#ef5a26',
    secundario: '#2b211c',
    suave: '#ffd7c6',
    acento: '#ffc3a8',
  },
};

export const CONTACTO = {
  mail: 'contacto@bigagency.com.ar',
  asunto: 'Natura x BIG: propuesta',
  ig: { usuario: '@bigagencyar', url: 'https://instagram.com/bigagencyar' },
  web: { t: 'bigagency.com.ar', url: 'https://www.bigagency.com.ar/' },
};

// ——— Portada (en la tapa de la revista)
export const PORTADA = {
  kicker: 'Propuesta de BIG · Diciembre 2026',
  bajada: 'Para explorar posibilidades de trabajo juntos.',
};

// ——— La agencia. Sin «Buenos Aires y Madrid» (como en D&D)
export const BIG = {
  titulo: 'Making BIG things happen.',
  bajada: 'Agencia de influencer marketing y representación de talentos: conectamos creadores con marcas, de la estrategia al reporte.',
  cifras: [
    { icono: 'megafono', titulo: 'Campañas realizadas', n: 3150, formato: 'mas' },
    { icono: 'mundo', titulo: 'Alcance acumulado', n: 233, formato: 'millones' },
    { icono: 'estrella', titulo: 'Marcas acompañadas', n: 520, formato: 'mas' },
  ],
  // la nota del equipo sobre las marcas de la categoría (compiten con Natura; se muestran porque prueban experiencia)
  categoria: 'Experiencia en cuidado personal con Dove, Axe, Head & Shoulders y Old Spice.',
};
export const MARCAS = [
  ['Dove', 'dove.webp'], ['Axe', 'axe.webp'], ['Head & Shoulders', 'head-shoulders.webp'], ['Old Spice', 'old-spice.webp'],
  ['PedidosYa', 'pedidosya.webp'], ['Mercado Libre', 'mercado-libre.webp'], ['Spotify', 'spotify.webp'], ['Disney', 'disney.webp'],
  ['Uber', 'uber.webp'], ['Prime Video', 'prime-video.webp'], ['Mercado Pago', 'mercado-pago.webp'], ['Beldent', 'beldent.png'],
  ['DiDi', 'didi.webp'], ['CapCut', 'capcut.webp'], ['Cinemark', 'cinemark.webp'], ['BYD', 'byd.webp'], ['Cif', 'cif.webp'],
  ['Temu', 'temu.webp'], ['Universal Music', 'universal-music.webp'], ['Virgin Music', 'virgin-music.webp'],
  ["McDonald's", 'mcdonald-s.webp'], ['KFC', 'kfc.webp'], ['Subway', 'subway.webp'],
];

// ——— El roster: los 11 del equipo. `r`: rubro; `p`: por qué con su línea (textos del equipo). Seguidores en miles
const f = n => `assets/fotos/${n}.webp`;
export const CREADORES = [
  { id: 'martu', nombre: 'Martu Morales', r: 'Baile y tendencias', foto: f('martu-morales'), redes: { instagram: 2300, tiktok: 7200 }, p: 'Trends y rutinas de cuidado corporal en formato TikTok.' },
  { id: 'giuli', nombre: 'Giuli Lourdes', r: 'Lifestyle y running', foto: f('giuli-lourdes'), redes: { instagram: 317, tiktok: 868 }, p: 'Cuidado corporal en su rutina de running y viajes.' },
  { id: 'eve', nombre: 'Eve Vidal', r: 'Cocina y bienestar', foto: f('eve-vidal'), redes: { instagram: 388, tiktok: 360, youtube: 40 }, p: 'Los ingredientes de Ekos, de la cocina al cuidado personal.' },
  { id: 'brisa', nombre: 'Yo Soy Brisa', r: 'Lifestyle', foto: f('yo-soy-brisa'), redes: { instagram: 771, tiktok: 1500, youtube: 596 }, p: 'Rutinas de cuidado facial contadas desde su día a día.' },
  { id: 'morena', nombre: 'Morena', r: 'Belleza y maquillaje', foto: f('morena'), redes: { instagram: 92, tiktok: 148, youtube: 4 }, p: 'Tutoriales y looks con el maquillaje de Una.' },
  { id: 'keruza', nombre: 'Keruza', r: 'Humor', foto: f('keruza'), redes: { instagram: 338, tiktok: 317, youtube: 3 }, p: 'Humor sobre regalos y fechas comerciales.' },
  { id: 'benca', nombre: 'Agus Benca', r: 'Humor y baile', foto: f('agus-benca'), redes: { instagram: 298, tiktok: 700 }, p: 'Trends de baile con las fragancias de Kaiak.' },
  { id: 'bruno', nombre: 'Bruno Rondini', r: 'Actor y humor', foto: f('bruno-rondini'), redes: { instagram: 127, tiktok: 92.4 }, p: 'Protagonista de una serie vertical de branded content.' },
  { id: 'cambra', nombre: 'Agus Cambra', r: 'Lifestyle', foto: f('agus-cambra'), redes: { instagram: 35.3, tiktok: 2000, youtube: 8 }, p: 'Lanzamientos de fragancias con una estética editorial.' },
  { id: 'facu', nombre: 'Facu Trivisonno', r: 'Humor y sketch', foto: f('facu-trivisonno'), redes: { instagram: 171, tiktok: 52.5 }, p: 'Sketches sobre la rutina de cuidado masculino.' },
  { id: 'nanu', nombre: 'Nanu Yael', r: 'Humor y lifestyle', foto: f('nanu-yael'), redes: { instagram: 202, tiktok: 1800 }, p: 'Presentación de Aura Alba con una estética floral y cercana.' },
];

// ——— Las líneas (del equipo) con sus creadores: el equipo las mostraba en dos secciones (Líneas y Roster); acá van
// juntas, una página por línea. `producto`: el packshot 3D (assets/productos; forma en FORMAS de producto.js).
// `c` color fuerte (aros, círculo); `pagina` y `forma`, el fondo. Mamá y Bebé salió: no tenía creadores.
export const LINEAS = [
  { id: 'tododia', linea: 'Tododia', d: 'Cuidado corporal para la rutina diaria.', producto: 'tododia', c: '#d9652c', pagina: '#ffe9dc', forma: '#f7b28c', creadores: ['martu', 'giuli'] },
  { id: 'ekos', linea: 'Ekos', d: 'Cuidado corporal y perfumería con activos de la biodiversidad amazónica.', producto: 'ekos', c: '#1f6b52', pagina: '#e4efe9', forma: '#9cc4b1', creadores: ['eve'] },
  { id: 'chronos', linea: 'Chronos Derma', d: 'Cuidado facial y dermocosmética.', producto: 'chronos', c: '#7b4fc0', pagina: '#f1ebf8', forma: '#cdb8ea', creadores: ['brisa'] },
  { id: 'una', linea: 'Una', d: 'Maquillaje y fragancias.', producto: 'una', c: '#b3261e', pagina: '#f8e6e1', forma: '#e9b9ae', creadores: ['morena'] },
  { id: 'kaiak', linea: 'Kaiak', d: 'Fragancias.', producto: 'kaiak', c: '#1f63c9', pagina: '#e3ecfb', forma: '#9fc0f2', creadores: ['keruza', 'benca', 'bruno'] },
  { id: 'essencial', linea: 'Essencial', d: 'Perfumería.', producto: 'essencial', c: '#6b2f5a', pagina: '#f4e8f0', forma: '#cfa6c3', creadores: ['cambra', 'facu'] },
  { id: 'aura', linea: 'Aura Alba', d: 'Nuevo perfume con rosa blanca, símbolo de la primera tienda.', producto: 'aura', c: '#a8780c', pagina: '#fbf3e3', forma: '#ecd39c', creadores: ['nanu'] },
];

// ——— Seis formas de empezar (del equipo). `k`: el objetivo; `cr`: creadores sugeridos (pasan en el teléfono).
// Textos acortados; sin los entregables ni la pauta (la resuelve la marca, como en D&D).
export const FORMATOS = [
  { id: 'lanzamientos', icono: 'chispas', t: 'Lanzamientos de producto', k: 'Awareness', d: 'Envío de producto y piezas nativas el día del lanzamiento. Ideal para Aura Alba.', cr: ['nanu', 'cambra', 'martu'] },
  { id: 'fechas', icono: 'regalo', t: 'Fechas comerciales y regalos', k: 'Ventas', d: 'Contenido para regalar en Navidad, Día de la Madre, del Padre y San Valentín, con foco en kits.', cr: ['keruza', 'eve', 'bruno'] },
  { id: 'squad', icono: 'creadores', t: 'Squad de creadores always-on', k: 'Consideración', d: 'Creadoras que integran Natura en su rutina durante varios meses.', cr: ['morena', 'brisa', 'giuli'] },
  { id: 'serie', icono: 'claqueta', t: 'Serie vertical de branded content', k: 'Engagement', d: 'Una historia en capítulos con los productos en la trama. Guion, casting y producción de BIG.', cr: ['bruno', 'benca', 'keruza'] },
  { id: 'consultoras', icono: 'charla', t: 'Contenido para consultoras', k: 'Venta directa', d: 'Piezas con creadores que la red de consultoras comparte con sus clientes.', cr: ['eve', 'giuli', 'cambra'] },
  { id: 'tiendas', icono: 'local', t: 'Tiendas, eventos y Natura Recicla', k: 'Tráfico', d: 'Creadores en las tiendas de calle y en las activaciones de Natura Recicla.', cr: ['martu', 'benca', 'morena'] },
];

// ——— Un año de oportunidades (del equipo). `l`: líneas (la primera es el producto 3D); `cr`: creadores sugeridos
export const CALENDARIO = [
  { id: 'dic', m: 'Dic', y: '2026', t: 'Fiestas', d: 'Regalos de fin de año, kits y última compra antes de Navidad.', l: ['essencial', 'ekos'], cr: ['keruza', 'eve', 'nanu'] },
  { id: 'feb', m: 'Feb', y: '2027', t: 'San Valentín', d: 'Fragancias para regalar en pareja, contado con humor.', l: ['kaiak', 'una'], cr: ['keruza', 'nanu', 'bruno'] },
  { id: 'mar', m: 'Mar', y: '2027', t: 'Día de la Mujer', d: 'Bellezas reales: creadoras que muestran su rutina sin filtros.', l: ['chronos', 'una'], cr: ['morena', 'brisa', 'giuli'] },
  { id: 'may', m: 'May', y: '2027', t: 'Hot Sale', d: 'Tráfico al e-commerce con códigos por creador.', l: ['tododia', 'kaiak'], cr: ['martu', 'benca', 'cambra'] },
  { id: 'jun', m: 'Jun', y: '2027', t: 'Día del Padre', d: 'Regalos para papá con sketches y guías de regalo.', l: ['kaiak', 'essencial'], cr: ['bruno', 'facu', 'keruza'] },
  { id: 'jul', m: 'Jul', y: '2027', t: 'Día del Amigo', d: 'Regalos entre amigos y contenido en dupla.', l: ['tododia', 'una'], cr: ['benca', 'giuli', 'nanu'] },
  { id: 'sep', m: 'Sep', y: '2027', t: 'Primavera', d: 'Fragancias y cuidado corporal para la nueva temporada.', l: ['tododia', 'aura'], cr: ['martu', 'nanu', 'brisa'] },
  { id: 'oct', m: 'Oct', y: '2027', t: 'Día de la Madre', d: 'La fecha más fuerte del año para la venta directa y las tiendas.', l: ['ekos'], cr: ['eve', 'cambra', 'giuli'] },
  { id: 'nov', m: 'Nov', y: '2027', t: 'Cyber Monday', d: 'Conversión online con piezas de producto y links directos.', l: ['chronos', 'essencial'], cr: ['brisa', 'morena', 'martu'] },
];

// ——— Propuestas a medida de cada marca (del equipo). Sin «Proyectos propios» (Kringe Kings, DOU, Minecraft), como en D&D
export const PROPUESTAS = [
  { img: 'assets/trabajos/p-loreal.jpg', marca: "L'Oréal Groupe", t: 'Primera fila', d: 'Diecisiete creadores y catorce marcas del grupo, en formato de desfile.' },
  { img: 'assets/trabajos/dd-burger.webp', marca: 'Dean & Dennys', t: 'Nuestra última propuesta', d: 'Agencia, roster y servicios contados desde el producto de la marca.' },
  { img: 'assets/trabajos/p-scrub.jpg', marca: 'Scrub Daddy', t: 'El lado alegre del lío', d: 'Cuatro creadores y una presentación interactiva basada en el uso del producto.' },
  { img: 'assets/trabajos/p-flower.jpg', marca: 'Justice', t: 'Flower in a Hurricane', d: 'Un trend en TikTok y Reels para potenciar una canción.' },
  { img: 'assets/trabajos/p-lavazza.jpg', marca: 'Lavazza', t: 'Café con carácter', d: 'Lavazza BLUE con tres personajes originales de Pelao Khe.' },
  { img: 'assets/trabajos/p-peya.jpg', marca: 'PedidosYa', t: '¡Llegamos!', d: 'Pack de creadores presentado como una compra en la app.' },
];

// ——— Armemos la propuesta + Conversemos (del equipo, en una sola parada). Lo elegido en formatos, fechas y
// creadores arma el brief del mail
export const CIERRE = {
  titulo: 'Conversemos.',
  bajada: 'Coordinemos una reunión para conocer los objetivos de Natura para 2027 y avanzar con un plan a medida.',
};
