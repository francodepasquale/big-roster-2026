// Los datos del deck BIG × 7UP Pink Lemonade Zero · Carnaval con Cami Yañez.
// Es el único archivo que hay que tocar para cambiar textos y cifras.
// Cifras de Cami: CRM de Big España, actualizadas el 16/12/2026. Lo estimado lleva «≈» y su criterio está en el LEEME.

export const MARCA = {
  nombre: '7UP Pink',
  producto: '7UP Pink Lemonade Zero Sugar',
  // La estética de la lata, adaptada con sutileza: el rosa, el rosa claro y el verde. El recurso gráfico es el
  // confeti de Carnaval en círculos llenos. El sistema de BIG (recuadros de vidrio, isologo, reglas) no cambia.
  estetica: {
    fondo: '#fff1f6',     // el papel de la página
    primario: '#e5126e',  // el rosa de la lata
    secundario: '#4a0a2b',// la tinta: títulos y fondos oscuros
    suave: '#f9bfd6',     // el rosa claro de la lata
    acento: '#2fb34a',    // el único acento: el verde de la lata (botón de adelante y capítulo actual)
  },
};

// El contacto: Julieta García, de Big España.
export const CONTACTO = {
  nombre: 'Julieta García',
  mail: 'camilayanezcontacto@gmail.com',
  telefono: '624 912 762',
  asunto: 'BIG × 7UP Pink · Carnaval con Cami Yañez',
};

// La idea: el título va en una píldora sobre la lata y las tres filas, en tarjetas alrededor de ella.
export const IDEA = {
  titulo: 'Un disfraz que sabe a limonada rosa',
  filas: [
    { icono: 'mascaras', titulo: 'Cami crea su disfraz 7UP Pink', bajada: 'Hecho a mano, inspirado en la lata.' },
    { icono: 'video', titulo: 'Lo cuenta en dos reels', bajada: 'El proceso del look y el día de Carnaval con la marca.' },
    { icono: 'bebida', titulo: '30 minutos en la calle', bajada: 'Repartiendo latas de 7UP Pink. El horario, con vuestro equipo.' },
  ],
};

// La creadora. Cifras del CRM (16/12/2026). Las vistas son la media por pieza en cada red.
export const CAMI = {
  id: 'cami', nombre: 'Cami Yañez', usuario: '@_camilayanez_', c: '#e5126e', foto: 'assets/fotos/cami-cara.webp',
  rubro: 'Creatividad, belleza y lifestyle · Madrid',
  redes: [
    { red: 'instagram', seguidores: 74.0, vistas: 104.5, interaccion: 3.8 },
    { red: 'tiktok', seguidores: 177.4, vistas: 45.4, interaccion: 7.8 },
  ],
};

// Javi, la pareja de Cami. Pendiente: confirmar su usuario para sumar sus cifras.
export const JAVI = { id: 'javi', nombre: 'Javi', c: '#2fb34a', foto: 'assets/fotos/javi-cara.webp' };

// Las piezas: pasan una por una en el mismo teléfono.
export const PIEZAS = [
  { id: 'reel1', icono: 'pincel', titulo: 'Reel · El look nace', bajada: 'De la lata al disfraz, paso a paso', cantidad: 1, pantalla: 'Así hice mi disfraz de 7UP Pink', tono: ['#e5126e', '#f9bfd6'] },
  { id: 'reel2', icono: 'mascaras', titulo: 'Reel · Día de Carnaval', bajada: 'El look en la calle, con la marca', cantidad: 1, pantalla: 'Carnaval en rosa', tono: ['#2fb34a', '#e5126e'] },
  { id: 'stories', icono: 'fotos', titulo: 'Stories durante el día', bajada: 'Orgánicas, sin coste extra', cantidad: 'extra', pantalla: 'En directo desde el Carnaval', tono: ['#f9bfd6', '#e5126e'] },
  { id: 'reparto', icono: 'bebida', titulo: 'Reparto de latas o merch', bajada: '30 minutos de acción en la calle', cantidad: 'presencia', pantalla: '¿Quién quiere una 7UP Pink?', tono: ['#4a0a2b', '#e5126e'] },
];

// La referencia de cómo se verían los reels (Instagram).
export const REFERENCIA = 'https://www.instagram.com/p/DgacvljgHsp/';

// Las dos opciones, con su precio. La diferencia se ve fila a fila.
export const OPCIONES = [
  {
    id: 'sola', titulo: 'Cami', caras: ['cami'], precio: '2.100 €',
    filas: [
      { icono: 'mascaras', titulo: 'Un disfraz personalizado', bajada: 'Inspirado en 7UP Pink' },
      { icono: 'instagram', titulo: '2 reels en su perfil', bajada: 'El proceso y el día de Carnaval' },
      { icono: 'presencia', titulo: '30 minutos en la calle', bajada: 'Con reparto de latas o merch' },
      { icono: 'fotos', titulo: 'Stories orgánicas', bajada: 'Sin coste extra' },
      { icono: 'valija', titulo: 'Viáticos de 1 persona', bajada: 'Incluidos' },
    ],
  },
  {
    id: 'pareja', titulo: 'Cami y Javi', caras: ['cami', 'javi'], precio: '2.800 €',
    filas: [
      { icono: 'dupla', titulo: 'Dos looks creados juntos', bajada: 'Inspirados en 7UP Pink' },
      { icono: 'instagram', titulo: '2 reels en colaboración', bajada: 'En los dos perfiles' },
      { icono: 'tiktok', titulo: '2 repost en TikTok', bajada: 'De los dos reels' },
      { icono: 'presencia', titulo: '30 minutos en la calle, los dos', bajada: 'Con reparto de latas o merch' },
      { icono: 'fotos', titulo: 'Stories en ambos perfiles', bajada: 'Sin coste extra' },
      { icono: 'valija', titulo: 'Traslado de 2 personas', bajada: 'Incluido' },
    ],
  },
];

// El calendario: cada fase con sus días (semanas de lunes a domingo). `c` es su color en el calendario.
export const CALENDARIO = [
  { icono: 'tilde', que: 'Nos confirmáis la propuesta', desde: '2027-01-04', hasta: '2027-01-10', c: '#2fb34a' },
  { icono: 'pincel', que: 'Cami trabaja el disfraz', desde: '2027-01-11', hasta: '2027-01-31', c: '#f9bfd6' },
  { icono: 'claqueta', que: 'Edición y producción', desde: '2027-02-01', hasta: '2027-02-07', c: '#c9a3ff' },
  { icono: 'video', que: 'Sale el reel del proceso', desde: '2027-02-08', hasta: '2027-02-14', c: '#e5126e' },
  { icono: 'mascaras', que: 'Carnaval: acción, stories y 2.º reel', desde: '2027-02-15', hasta: '2027-02-28', c: '#4a0a2b' },
];

export const CIERRE = { titulo: '¿Hablamos?' };
