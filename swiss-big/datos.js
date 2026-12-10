// Los datos del deck Swiss Medical × BIG «Entrená tranquilo». Es el único archivo de contenido.
// Todo sale del deck del equipo (materiales/base-original): textos acortados y reordenados, nada inventado.

export const MARCA = {
  nombre: 'Swiss Medical',
  campana: 'Entrená tranquilo',
  // La estética de Swiss Medical, adaptada con sutileza: su rojo, el rosa suave y la tinta del deck del equipo.
  // El recurso gráfico es el de su logo: cuatro cuadrados redondeados que dejan una cruz blanca entre ellos.
  estetica: {
    fondo: '#f7f6f7',     // el papel de la página
    primario: '#c80032',  // el rojo Swiss: la mancuerna y las formas grandes
    secundario: '#2b2530',// la tinta: títulos y fondos oscuros
    suave: '#fbe8ee',     // el rosa claro para formas de fondo
    acento: '#c80032',    // el único acento de la interfaz (con ícono blanco): botón de adelante y capítulo actual
    hondo: '#9e0027',     // el rojo oscuro, solo para formas sobre rojo
  },
};

export const CONTACTO = {
  mail: 'contacto@bigagency.com.ar',
  asunto: 'Swiss Medical × BIG · Entrená tranquilo',
};

// La idea, en una frase y dos capas (la técnica y Swiss Medical), con el insight arriba.
export const IDEA = {
  titulo: 'Entrená tranquilo.',
  // (la bajada «La técnica es la primera protección. Swiss Medical, la segunda.» se sacó: repetía las dos tarjetas)
  filas: [
    { icono: 'alerta', titulo: 'Los accidentes pasan aunque entrenes bien', bajada: '' },
    { icono: 'pesa', titulo: 'La técnica', bajada: 'La primera protección.' }, // del deck del equipo («Cuatro creadores, con humor» no se entendía, 10/12)
    { icono: 'escudo', titulo: 'Swiss Medical', bajada: 'Entra cuando aparece el imprevisto.' },
  ],
};

// Así es un episodio: cinco momentos que pasan en el mismo teléfono.
// `pantalla`: 'foto' (una foto del creador con la línea como subtítulo), 'swiss' (la placa roja) o 'comentario'.
export const EPISODIO = [
  { icono: 'medalla', titulo: 'El desafío', bajada: 'Los cuatro compiten por la técnica más prolija.', pantalla: 'foto', creador: 'juli', linea: 'La técnica más prolija.' },
  { icono: 'risa', titulo: 'La corrección', bajada: 'Se marcan los errores entre ellos, con humor.', pantalla: 'foto', creador: 'lucas', linea: 'Técnica primero, después el peso.' },
  { icono: 'zapatilla', titulo: 'El imprevisto', bajada: 'Una zapatilla desatada, una toalla en el piso.', pantalla: 'foto', creador: 'nico', linea: 'Una zapatilla desatada.' },
  { icono: 'escudo', titulo: 'Entra Swiss', bajada: '«Tranqui, estás cubierto».', pantalla: 'swiss', linea: 'Tranqui, estás cubierto.' },
  { icono: 'charla', titulo: 'La comunidad', bajada: '«¿Qué ejercicio te cuesta a vos?»', pantalla: 'comentario', creador: 'gena', linea: '¿Qué ejercicio te cuesta a vos?' },
];

// Qué comunicamos: la misma producción sirve para tres productos; la marca elige y adaptamos el momento en que entra.
export const PRODUCTOS = [
  {
    id: 'accidentes', icono: 'escudo', nombre: 'Accidentes Personales', corto: 'Seguro de Accidentes Personales',
    frase: 'Si igual te pasa algo entrenando, estás cubierto.',
    filas: [
      { icono: 'pesa', texto: 'Para quien entrena seguido y suma riesgo sin darse cuenta.' },
      { icono: 'diana', texto: 'El uso más directo de la idea.' },
    ],
  },
  {
    id: 'prepaga', icono: 'estetoscopio', nombre: 'Prepaga', corto: 'Swiss Medical Prepaga',
    frase: 'Antes de entrenar, chequeate. Y si te lesionás, tenés a quién ir.',
    filas: [
      { icono: 'tilde', texto: 'Chequeo antes de arrancar.' },
      { icono: 'corazon', texto: 'Seguimiento mientras entrenás.' },
      { icono: 'estetoscopio', texto: 'Traumatología, kinesiología y deportología.' },
    ],
  },
  {
    id: 'instituciones', icono: 'local', nombre: 'Instituciones deportivas', corto: 'Clubes, gimnasios, escuelas y academias',
    frase: 'En cualquier gimnasio o club, el que entrena tiene que estar cubierto.',
    filas: [
      { icono: 'maletin', texto: 'Para quien decide la cobertura: dueños, coordinadores y profes.' },
      { icono: 'creadores', texto: 'Los creadores hablan como coaches.' },
    ],
  },
];

// Los creadores. Cifras en miles (seguidores a noviembre de 2026, del deck del equipo).
// TikTok de Lucas, Gena y Nico y YouTube de Nico: cifras que pasó Tomás el 10/12. Sin Twitch (pedido del 10/12). `reel`: un reel de cada uno, con sus vistas.
export const CREADORES = [
  {
    id: 'juli', nombre: 'Juli Savioli', usuario: '@julisavioli', c: '#c80032', rol: 'Alcance masivo', rolIcono: 'megafono',
    bajada: 'Ganadora de UFA 2026. Actriz, cantante y bailarina.',
    foto: 'assets/fotos/juli-savioli.webp', foco: '50% 18%',
    redes: { tiktok: 8900, instagram: 2500, youtube: 980 },
    links: { tiktok: 'https://www.tiktok.com/@julisavioli', instagram: 'https://www.instagram.com/julisavioli/', youtube: 'https://www.youtube.com/@julisaviolioficial' },
    reel: { video: 'assets/video/juli.mp4', img: 'assets/video/juli.jpg', url: 'https://www.instagram.com/reel/Dfx6ZHBj8f0/', vistas: '1 M', desde: 12 },
  },
  {
    id: 'lucas', nombre: 'Lucas Monopoli', usuario: '@lucasmonopoli', c: '#e0567a', rol: 'Humor', rolIcono: 'risa',
    bajada: 'Entrenamiento y musculación, «todo con humor».',
    foto: 'assets/fotos/lucas-monopoli.webp', foco: '50% 20%',
    redes: { instagram: 99.4, tiktok: 182.9 },
    links: { instagram: 'https://www.instagram.com/lucasmonopoli/', tiktok: 'https://www.tiktok.com/@lucasmonopoli' },
    reel: { video: 'assets/video/lucas.mp4', img: 'assets/video/lucas.jpg', url: 'https://www.instagram.com/reel/Dbgny56uG06/', vistas: '73,5 mil' },
  },
  {
    id: 'gena', nombre: 'Gena Pedrazzoli', usuario: '@genapedrazzoli', c: '#2b2530', rol: 'Coach', rolIcono: 'medalla',
    bajada: 'Coach y co-host del podcast Raw Project.',
    foto: 'assets/fotos/gena-pedrazzoli.webp', foco: '50% 22%',
    redes: { instagram: 61.8, tiktok: 192.8 },
    links: { instagram: 'https://www.instagram.com/genapedrazzoli/', tiktok: 'https://www.tiktok.com/@genapedrazzoli' },
    reel: { video: 'assets/video/gena.mp4', img: 'assets/video/gena.jpg', url: 'https://www.instagram.com/reel/DfSTAwTPuOX/', vistas: '14,8 mil' },
  },
  {
    id: 'nico', nombre: 'Nico Grasso', usuario: '@grassonico', c: '#8a8289', rol: 'Coach', rolIcono: 'medalla',
    bajada: 'Fitness y asesorías 1 a 1. Co-host de Raw Project.',
    foto: 'assets/fotos/nico-grasso.webp', foco: '50% 14%',
    redes: { instagram: 22.9, tiktok: 18.3, youtube: 6.2 },
    links: { instagram: 'https://www.instagram.com/grassonico/', tiktok: 'https://www.tiktok.com/@grassonico', youtube: 'https://www.youtube.com/@grassonico' },
    reel: { video: 'assets/video/nico.mp4', img: 'assets/video/nico.jpg', url: 'https://www.instagram.com/reel/DUb9CEAjoKk/', vistas: '16,7 mil' },
  },
];

// Por qué Swiss: las razones del equipo que no se dicen en otra parada (flexibilidad = productos; alcance = creadores; reutilizable = derechos de uso).
export const PORQUE = {
  titulo: 'Prevención contada por quienes entrenan.',
  filas: [
    { icono: 'medalla', titulo: 'Credibilidad', bajada: 'Hablan profesionales del entrenamiento, no una publicidad.' },
    { icono: 'creadores', titulo: 'Cuatro audiencias en una pieza', bajada: 'Likes y comentarios en un solo posteo.' },
    { icono: 'diana', titulo: 'El público justo', bajada: 'Gente que entrena seguido.' },
  ],
};

// Qué incluye y cuándo: cada entregable es una cifra grande con su unidad.
export const ENTREGABLES = {
  titulo: 'Qué incluye. Y cuándo.',
  filas: [
    { icono: 'video', num: '2', unidad: 'episodios colaborativos', bajada: 'Instagram + TikTok de cada uno.' },
    { icono: 'megafono', num: '3', unidad: 'meses de derechos de uso', bajada: '' },
    { icono: 'escudo', num: '+1', unidad: 'mes de exclusividad', bajada: 'En seguros y prepagas.' },
    { icono: 'mas', num: '+1', unidad: 'episodio opcional', bajada: '', opcional: true },
  ],
  cuando: { titulo: 'Enero', bajada: 'El mes con más altas en gimnasios.' },
};

export const CIERRE = {
  titulo: 'Swiss, ¿arrancamos el año entrenando tranquilos?',
  bajada: 'Definimos juntos el producto, los ejercicios y las fechas.',
  swity: { img: 'assets/fotos/swity.png', frase: '¡Técnica primero, después el peso!' },
};

// Los títulos gigantes de cada parada (van en el fondo, detrás de la mancuerna y de los teléfonos). Salen del deck del
// equipo: «Entrená tranquilo», la frase de Swity, «Ustedes eligen…», etc. La primera línea va en gris; el resto, en tinta.
export const GIGANTES = {
  idea: ['Entrená', 'tranquilo.'],
  episodio: ['Técnica primero,', 'después el peso.'],
  productos: ['3 mensajes', 'clave.'],
  creadores: ['Cuatro que entrenan en serio.'],
  porque: ['Prevención contada', 'por quienes entrenan.'],
  entregables: ['Qué incluye.', 'Y cuándo.'],
  hablamos: ['Swiss, ¿arrancamos', 'el año entrenando', 'tranquilos?'],
};
