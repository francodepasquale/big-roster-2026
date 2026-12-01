// datos.js — todo el texto del deck. El roster está en roster.js.
// Fuente: el deck «Dean & Dennys x BIG» del equipo (materiales/base-original). No hay datos nuevos: se recortó y ordenó.

// ——— La marca: una sola pantalla (ellos ya saben quiénes son)
export const MARCA = {
  cifra: 50,
  lineas: ['Nació de un viaje a Nueva York.', 'El primer local, en Palermo.', 'Hoy, en todo el país.'],
};
// ——— Próximo capítulo: Dean & Dennys × BIG
export const CAPITULO = 'Un socio de marketing para la nueva etapa.';

// ——— BIG: quiénes somos, las cifras y las marcas, en una pantalla
export const BIG = 'Agencia de influencer marketing y representación de talentos. Buenos Aires y Madrid.';
export const NUMEROS = [
  { icono: 'ic-megafono', titulo: 'Campañas realizadas', n: 3150, formato: 'mas' },
  { icono: 'ic-alcance', titulo: 'Alcance acumulado', n: 233, formato: 'millones' },
  { icono: 'ic-marcas', titulo: 'Marcas acompañadas', n: 520, formato: 'mas' },
];
// McDonald's, KFC y Subway también confiaron en BIG, pero compiten con Dean & Dennys: quedan afuera
export const MARCAS = [
  ['PedidosYa', 'pedidosya.webp'], ['Mercado Libre', 'mercado-libre.webp'], ['Disney', 'disney.webp'],
  ['Spotify', 'spotify.webp'], ['Beldent', 'beldent.png'], ['Uber', 'uber.webp'], ['Prime Video', 'prime-video.webp'],
  ['Axe', 'axe.webp'], ['Mercado Pago', 'mercado-pago.webp'], ['DiDi', 'didi.webp'], ['CapCut', 'capcut.webp'],
  ['Dove', 'dove.webp'], ['Cinemark', 'cinemark.webp'], ['BYD', 'byd.webp'], ['Old Spice', 'old-spice.webp'],
  ['Universal Music', 'universal-music.webp'], ['Temu', 'temu.webp'], ['Cif', 'cif.webp'],
  ['Head & Shoulders', 'head-shoulders.webp'], ['Virgin Music', 'virgin-music.webp'],
];

// ——— El menú (la carne)
export const RUBROS = ['Todos', 'Humor', 'Lifestyle', 'YouTube', 'Temáticos', 'Deporte y baile'];
export const ESPANA = 'También hay roster en España: humor, moda, viajes y running.';
// los talentos que tienen un reel en la ficha
export const REELS = {
  'Pelao Khe': 'pelao-khe', 'Juli Savioli': 'juli-savioli', 'Benja Calero': 'benja-calero', 'Dulce Pink': 'dulce-pink',
  'Pablo Bruschi': 'pablo-bruschi', 'Pía Scarnato': 'pia-scarnato', 'Cris Pierri': 'cris-pierri', 'Renata Blasevich': 'renata-blasevich',
  'Mariano Bondar': 'mariano-bondar', 'Ber Scarnato': 'ber-scarnato', 'Hilario José': 'hilario-jose',
};

// ——— Los servicios de bigagency.com.ar. En la comanda, cada uno suma su ingrediente a la hamburguesa
// (el pan y la tapa van siempre): Simple es una carne, Doble suma la segunda y Con todo lleva todo
export const SERVICIOS = [
  { id: 'talento', t: 'Representación de talentos', corto: 'Representación de talentos', ing: 'La salsa', capas: ['salsa'], icono: 'ing-salsa' },
  { id: 'campanas', t: 'Campañas con creadores', corto: 'Campañas con creadores', ing: 'La carne', capas: ['carne2'], icono: 'ing-carne' },
  { id: 'contenido', t: 'Producción de contenido', corto: 'Producción de contenido', ing: 'La doble con cheddar', capas: ['carne1', 'cheddar1'], icono: 'ing-carne' },
  { id: 'estudio', t: 'Estudio propio', corto: 'Estudio propio', ing: 'El doble cheddar', capas: ['cheddar2'], icono: 'ing-cheddar' },
  { id: 'paid', t: 'Paid media', corto: 'Paid media', ing: 'La cebolla crispy', capas: ['cebolla'], icono: 'ing-cebolla' },
  { id: 'dooh', t: 'Vía pública digital', corto: 'Vía pública digital', ing: 'La lechuga', capas: ['lechuga'], icono: 'ing-lechuga' },
];
// ——— La receta: el juego. Cada ingrediente es una etapa; elegirlo lo suma a la hamburguesa (capas) y dice lo
// importante de esa etapa en una línea
export const PASOS = [
  { ing: 'El pan', icono: 'ing-pan', capas: ['pan'], t: 'Brief y planificación', d: 'Objetivos, audiencia, presupuesto y fechas. Todo se apoya acá.' },
  { ing: 'La salsa', icono: 'ing-salsa', capas: ['salsa'], t: 'Concepto y talento', d: 'La idea y los perfiles con más afinidad con la marca.' },
  { ing: 'La carne', icono: 'ing-carne', capas: ['carne2', 'carne1'], t: 'Contratación y coordinación', d: 'Cada talento con su contrato, su fecha y un responsable.' },
  { ing: 'El cheddar', icono: 'ing-cheddar', capas: ['cheddar2', 'cheddar1'], t: 'Producción', d: 'Guion, rodaje y edición, aprobados antes de publicar.' },
  { ing: 'Lechuga y cebolla', icono: 'ing-cebolla', capas: ['lechuga', 'cebolla'], t: 'Publicación y amplificación', d: 'En fecha, con paid media y vía pública en la mejor ventana.' },
  { ing: 'La tapa', icono: 'ing-tapa', capas: ['tapa'], t: 'Medición y reporte', d: 'Resultados, costos y aprendizajes para la próxima.' },
];

// ——— La campaña 360: seis piezas que giran alrededor de la hamburguesa, con su texto corto
export const ETAPAS = [
  { id: 'creadores', t: 'Creadores', d: 'Perfiles con afinidad real con la marca, cada uno con su formato.' },
  { id: 'redes', t: 'Redes de la marca', d: 'Contenido nativo para las cuentas de Dean & Dennys.' },
  { id: 'paid', t: 'Paid media', d: 'Pauta sobre las piezas que mejor rinden, sucursal por sucursal.' },
  { id: 'dooh', t: 'Vía pública', d: 'Pantallas digitales cerca de los locales.' },
  { id: 'delivery', t: 'Delivery', d: 'Promos alineadas con las apps, para convertir en pedidos.' },
  { id: 'medicion', t: 'Medición', d: 'Todo en un reporte: alcance, interacción y costo por resultado.' },
];

// ——— Nuestra cocina: propuestas recientes (estampillas), con el texto al mínimo. Los proyectos propios (DOU, Kringe
// Kings y el Mundial de Minecraft) salieron en la v3 a pedido de Tomás
export const PROPUESTAS = [
  { img: 'p-redbull.jpg', marca: 'Red Bull', t: 'Último en pie', d: 'Branded content con Pelao Khe: un torneo de quemado con narrativa de gran evento deportivo.' },
  { img: 'p-peya.jpg', marca: 'PedidosYa', t: '¡Llegamos!', d: 'Pack de creadores presentado como una experiencia de compra inspirada en la app.' },
  { img: 'p-scrub.jpg', marca: 'Scrub Daddy', t: 'El lado alegre del lío', d: 'Campaña con cuatro creadores y una presentación interactiva basada en el uso del producto.' },
  { img: 'p-lavazza.jpg', marca: 'Lavazza', t: 'Café con carácter', d: 'Campaña para Lavazza BLUE con tres personajes originales de Pelao Khe.' },
  { img: 'p-loreal.jpg', marca: "L'Oréal Groupe", t: 'Primera fila', d: 'Pack multimarca de creadores para el grupo, presentado en formato de desfile.' },
  { img: 'p-flower.jpg', marca: 'Justice', t: 'Flower in a Hurricane', d: 'Activación de un trend en TikTok y Reels para potenciar el posicionamiento de la canción.' },
];

// ——— La comanda
export const COMBOS = [
  { id: 'simple', t: 'Simple', serv: ['talento', 'campanas'] },
  { id: 'doble', t: 'Doble', serv: ['talento', 'campanas', 'contenido'] },
  { id: 'contodo', t: 'Con todo', serv: ['talento', 'campanas', 'contenido', 'estudio', 'paid', 'dooh'] },
];
// lo que lleva siempre la hamburguesa de la comanda
export const BASE_COMANDA = ['pan', 'tapa'];
export const PEDIDO_SUGERIDO = 'contodo';
export const CONTACTO = {
  mail: 'contacto@bigagency.com.ar',
  ig: { usuario: '@bigagencyar', url: 'https://instagram.com/bigagencyar' },
  web: { t: 'bigagency.com.ar', url: 'https://www.bigagency.com.ar/' },
};
export const CIERRE = 'Coordinemos una reunión para conocer los objetivos de la marca y armar el plan a medida.';
