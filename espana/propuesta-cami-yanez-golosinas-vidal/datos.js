// Los datos del deck Cami Yañez × Golosinas Vidal. Es el único archivo de datos: la marca y su estética, la idea,
// el look, los vídeos de referencia, las piezas, la creadora y el contacto.
// Cifras de Cami: CRM Big España (seguidores actualizados el 21/12/2026).

export const MARCA = {
  nombre: 'Vidal',
  producto: 'Golosinas Vidal',
  // La estética sale de la fresa de Vidal: rosas y verdes. El recurso gráfico es la onda del contorno de su logo
  // (ver .onda en styles.css); el logo de Vidal va en su azul, solo como marca.
  estetica: {
    fondo: '#fff2f5',      // el papel: un blanco rosado
    primario: '#5bb259',   // el verde de la hoja: portada y cierre
    secundario: '#4b1229', // la tinta: un frambuesa muy oscuro
    suave: '#ffd5df',      // el rosa claro de las formas de fondo
    verdeSuave: '#d8f0cf', // el verde claro de las formas de fondo
    acento: '#ff8fb0',     // el único acento de la interfaz: el rosa de la fresa
    fresa: '#d8294f',      // el rojo de la golosina (solo en el objeto y en el look)
    hoja: '#4ea54b',       // el verde de la hoja
  },
};

export const CONTACTO = {
  nombre: 'Julieta García',
  mail: 'julieta@bigagency.com.es',
  telefono: '624 912 762',
  asunto: 'Cami Yañez × Vidal',
};

// La idea en una frase y tres filas.
export const IDEA = {
  titulo: 'Cami se viste de Vidal.',
  filas: [
    { icono: 'remera', titulo: 'Un look inspirado en las golosinas', bajada: 'Cami diseña un outfit completo a partir de las golosinas Vidal.' },
    { icono: 'video', titulo: 'Del boceto al look, en cámara', bajada: 'El proceso y el resultado, contados en sus redes.' },
    { icono: 'corazon', titulo: 'El producto, en el centro', bajada: 'Las golosinas aparecen en cámara como punto de partida del look.' },
  ],
};

// De la golosina al look: lo que la golosina le da al outfit. La golosina protagonista la elige la marca.
export const LOOK = {
  titulo: 'De la golosina al look.',
  claves: [
    { icono: 'pincel', titulo: 'El color', bajada: 'Los colores de la golosina elegida', c: '#d8294f' },
    { icono: 'chispas', titulo: 'La textura', bajada: 'El brillo de la goma o el azúcar que la cubre', c: '#5bb259' },
    { icono: 'remera', titulo: 'La forma', bajada: 'Volúmenes y siluetas que la recuerdan', c: '#e0608a' },
  ],
  abierto: 'El look se arma en torno a la golosina a la que queráis dar protagonismo.',
};

// Los vídeos de referencia: pasan uno por uno en el mismo teléfono.
// Para sumar otro, una línea más (el vídeo en assets/video/, 720×1280, H.264).
export const REFERENCIAS = [
  { id: 'moschino', video: 'assets/video/referencia-1.mp4', poster: 'assets/video/referencia-1.jpg', titulo: 'Cami × Moschino', bajada: 'Cómo cuenta un look en vídeo' },
];

// Las piezas: 1 TikTok y 1 reel, juntos (TikTok primero, que es su red con más alcance).
export const PIEZAS = [
  { id: 'tiktok', icono: 'tiktok', titulo: 'TikTok', cantidad: 1 },
  { id: 'reel', icono: 'instagram', titulo: 'Reel de Instagram', cantidad: 1 },
];
export const PIEZAS_TEXTO = { titulo: 'TikTok e Instagram', bajada: 'Contando el proceso y el resultado final' };

// La creadora. Cifras del CRM: seguidores, vistas medias por pieza e interacción media.
export const CREADORA = {
  nombre: 'Cami Yañez',
  usuario: '@_camilayanez_',
  foto: 'assets/fotos/cami.webp',
  cara: 'assets/fotos/cami-cara.webp',
  lugar: 'Madrid',
  rubro: 'Lifestyle, arte y belleza',
  titulo: 'Cami convierte un look en una historia.',
  redes: [
    { red: 'tiktok', seguidores: 177587, vistas: 56502, interaccion: 8.31, link: 'https://www.tiktok.com/@_camilayanez_' },
    { red: 'instagram', seguidores: 74002, vistas: 87141, interaccion: 3.98, link: 'https://www.instagram.com/_camilayanez_/' },
  ],
};

// Qué golosina lleva el objeto 3D en cada parada: 'fresa', 'arbol-verde' o 'arbol-rojo' (el arbolito de gominola
// de Vidal con bolitas de colores; ver armarGolosinas en objeto.js). Cambia en el viaje de una parada a otra.
export const GOLOSINA_POR_PARADA = {
  portada: 'fresa', idea: 'fresa', look: 'arbol-verde', referencias: 'arbol-rojo', piezas: 'arbol-verde', cami: 'arbol-rojo', hablamos: 'fresa',
};

// Los colores de los dedos (las formas donde va la información), en el orden en que se reparten.
export const COLORES_DEDOS = ['var(--amarillo)', 'var(--lima)', 'var(--naranja)', 'var(--rosa)'];
// En cada parada, los dedos evitan el color de su fondo (los fondos están en styles.css, .fondo--*)
export const COLORES_POR_PARADA = {
  look: ['var(--amarillo)', 'var(--lima)', '#ffffff', 'var(--naranja)'],
  referencias: ['var(--rosa)', 'var(--lima)', 'var(--naranja)', '#ffffff'],
  piezas: ['var(--amarillo)', 'var(--rosa)', 'var(--naranja)', '#ffffff'],
  cami: ['var(--amarillo)', 'var(--lima)', 'var(--rosa)', '#ffffff'],
};

export const CIERRE = {
  titulo: '¿Hablamos?',
};
