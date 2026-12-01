// datos.js — todo el texto del deck. El roster está en roster.js.
// Fuente: el deck «Dean & Dennys x BIG» del equipo (materiales/base-original). No hay datos nuevos: se recortó y ordenó.

// ——— BIG: quiénes somos, las cifras y las marcas, en una pantalla
export const BIG = 'Agencia de influencer marketing y representación de talentos.';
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

// ——— Los servicios. En la comanda, cada uno suma su ingrediente a la hamburguesa (el pan y la tapa van siempre):
// Simple es una carne, Doble suma la salsa y el cheddar, y Con todo lleva todo. Paid media y vía pública salieron en
// la v6: los resuelve la marca
export const SERVICIOS = [
  { id: 'talento', t: 'Representación de talentos', corto: 'Representación de talentos', ing: 'La carne', capas: ['carne2'], icono: 'ing-carne' },
  { id: 'campanas', t: 'Campañas con creadores', corto: 'Campañas con creadores', ing: 'La salsa y el cheddar', capas: ['salsa', 'cheddar2'], icono: 'ing-salsa' },
  { id: 'contenido', t: 'Producción de contenido', corto: 'Producción de contenido', ing: 'La segunda carne con cheddar', capas: ['carne1', 'cheddar1'], icono: 'ing-cheddar' },
  { id: 'estudio', t: 'Estudio propio', corto: 'Estudio propio', ing: 'Lechuga y cebolla', capas: ['lechuga', 'cebolla'], icono: 'ing-lechuga' },
];

// ——— La comanda
export const COMBOS = [
  { id: 'simple', t: 'Simple', serv: ['talento'] },
  { id: 'doble', t: 'Doble', serv: ['talento', 'campanas'] },
  { id: 'contodo', t: 'Con todo', serv: ['talento', 'campanas', 'contenido', 'estudio'] },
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
