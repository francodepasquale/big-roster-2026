// Los datos del deck. Es el único archivo que hay que tocar para cambiar el contenido:
// la estética, la idea, las 24 puertas, los combos, los beneficios y el contacto.
// Las cifras de los creadores salen del roster público (roster.bigagency.com.ar, 01/12/2026), en miles.

export const MARCA = {
  nombre: 'BIG',
  // La estética: un pulóver navideño tejido (punto jersey con guardas), papel crema, estrellas a crayón y polaroids.
  // Navidad en Argentina es en verano: nada de nieve ni copos. Las guardas llevan estrellas, pinos, regalos y soles.
  estetica: {
    fondo: '#f4ead6',     // el papel crema
    primario: '#b51f2c',  // el rojo del tejido
    secundario: '#3b0b10',// la tinta: un bordó casi negro para títulos y textos
    suave: '#f1e2c4',     // la lana cruda de las guardas
    acento: '#f2b632',    // el único acento de la interfaz: el dorado de la estrella
  },
  // los otros colores del tejido (solo en los fondos y las puertas, nunca en la interfaz)
  lana: { bordo: '#6f0d14', verde: '#1f4a37', celeste: '#9cc5ee' },
};

export const CONTACTO = {
  mail: 'contacto@bigagency.com.ar',
  asunto: 'Calendario de adviento BIG',
};

// La idea, en una frase y tres filas.
export const IDEA = {
  titulo: 'Una cuenta regresiva para descubrir todo lo que podemos crear juntos.',
  filas: [
    { icono: 'calendario', titulo: '24 puertas', bajada: 'Una por día, del 1 al 24 de diciembre.' },
    { icono: 'creadores', titulo: '24 historias', bajada: 'Las de nuestros creadores, una detrás de cada puerta.' },
    { icono: 'regalo', titulo: 'Para tu marca', bajada: 'Campañas, colaboraciones y lanzamientos para cerrar el año.' },
  ],
};

// Lo que puede haber detrás de cada puerta.
export const HISTORIAS = {
  titulo: 'Detrás de cada puerta hay una historia.',
  filas: [
    { icono: 'megafono', titulo: 'Campañas', bajada: 'Las que nos desafiaron.' },
    { icono: 'cohete', titulo: 'Lanzamientos', bajada: 'Los que marcaron tendencia.' },
    { icono: 'chispas', titulo: 'Experiencias', bajada: 'Para vivir con su comunidad.' },
    { icono: 'dupla', titulo: 'Colaboraciones', bajada: 'Las que conectaron.' },
    { icono: 'medalla', titulo: 'Casos de éxito', bajada: 'Y los creadores que los hicieron posibles.' },
  ],
};

// Las 24 puertas: un creador del roster por día, en orden. `encuadre` es dónde cae la cara en la polaroid (object-position).
// Para cambiar quién va detrás de una puerta, se cambia el orden de esta lista (puerta 1 = el primero).
export const CREADORES = [
  { id: 'pia-scarnato', nombre: 'Pía Scarnato', usuario: '@piascarnato', rubro: 'Humor · Lifestyle', foto: 'assets/fotos/pia-scarnato.webp', redes: { instagram: 1100, tiktok: 2100, youtube: 993 } },
  { id: 'pelao-khe', nombre: 'Pelao Khe', usuario: '@pelao.khe', rubro: 'Humor · Sketch', foto: 'assets/fotos/pelao-khe.webp', redes: { instagram: 3000, tiktok: 5600, youtube: 100 } },
  { id: 'martu-morales', nombre: 'Martu Morales', usuario: '@martuumoraless', rubro: 'Trend · Lifestyle', foto: 'assets/fotos/martu-morales.webp', redes: { instagram: 2300, tiktok: 7200 }, encuadre: '50% 22%' },
  { id: 'cris-pierri', nombre: 'Cris Pierri', usuario: '@crispierri', rubro: 'Humor · Sketch', foto: 'assets/fotos/cris-pierri.webp', redes: { instagram: 947, tiktok: 3300, youtube: 1070 }, encuadre: '50% 46%' },
  { id: 'juli-savioli', nombre: 'Juli Savioli', usuario: '@julisavioli', rubro: 'Humor · Sketch · Fitness', foto: 'assets/fotos/juli-savioli.webp', redes: { instagram: 2500, tiktok: 8900, youtube: 981 } },
  { id: 'los-arias-brothers', nombre: 'Los Arias Brothers', corto: 'Los Arias', usuario: '@losariasbrothers', rubro: 'Humor · Sketch', foto: 'assets/fotos/los-arias-brothers.webp', redes: { instagram: 1300, tiktok: 5400, youtube: 1200 }, encuadre: '50% 40%' },
  { id: 'renata-blasevich', nombre: 'Renata Blasevich', usuario: '@renatablasevich', rubro: 'Humor · Sketch', foto: 'assets/fotos/renata-blasevich.webp', redes: { instagram: 329, tiktok: 2300 } },
  { id: 'pablo-bruschi', nombre: 'Pablo Bruschi', usuario: '@pablobruschi', rubro: 'Humor · Youtuber', foto: 'assets/fotos/pablo-bruschi.webp', redes: { instagram: 1700, tiktok: 15200, youtube: 11900 } },
  { id: 'dulce-pink', nombre: 'Dulce Pink', usuario: '@_dulcepink_', rubro: 'Humor · Lifestyle', foto: 'assets/fotos/dulce-pink.webp', redes: { instagram: 1000, tiktok: 2500, youtube: 9.2 } },
  { id: 'tomas-alvarez', nombre: 'Tomás Alvarez', usuario: '@tomas_alvarez_ok', rubro: 'Humor · Sketch', foto: 'assets/fotos/tomas-alvarez.webp', redes: { instagram: 1200, tiktok: 3100, youtube: 352 }, encuadre: '50% 40%' },
  { id: 'yo-soy-brisa', nombre: 'Yo Soy Brisa', corto: 'Brisa', usuario: '@yosoybrisaa', rubro: 'Lifestyle', foto: 'assets/fotos/yo-soy-brisa.webp', redes: { instagram: 771, tiktok: 1500, youtube: 596 } },
  { id: 'inacho', nombre: 'iNacho', usuario: '@inachomer', rubro: 'Humor · Entrevistas', foto: 'assets/fotos/inacho.webp', redes: { instagram: 762, tiktok: 3100, youtube: 516 } },
  { id: 'fran-tita', nombre: 'Fran Tita', usuario: '@tita.fran', rubro: 'Lifestyle', foto: 'assets/fotos/fran-tita.webp', redes: { instagram: 768, tiktok: 2900 } },
  { id: 'benja-calero', nombre: 'Benja Calero', usuario: '@benjacalero01', rubro: 'Humor · Youtuber', foto: 'assets/fotos/benja-calero.webp', redes: { instagram: 1100, tiktok: 6200, youtube: 28000 } },
  { id: 'domi-faena', nombre: 'Domi Faena', usuario: '@domifaena', rubro: 'Humor · Lifestyle', foto: 'assets/fotos/domi-faena.webp', redes: { instagram: 534, tiktok: 524, youtube: 6.4 } },
  { id: 'mariano-bondar', nombre: 'Mariano Bondar', usuario: '@mariano_bondar', rubro: 'Humor · Youtuber', foto: 'assets/fotos/mariano-bondar.webp', redes: { instagram: 801, tiktok: 433.5, youtube: 2300 } },
  { id: 'hablemos-de-cine', nombre: 'Hablemos de Cine', corto: 'Hablemos de Cine', usuario: '@hablemosdecinee_', rubro: 'Cine', foto: 'assets/fotos/hablemos-de-cine.webp', redes: { instagram: 859, tiktok: 547.1, youtube: 96.1 } },
  { id: 'lubru-invierte', nombre: 'Lubru Invierte', usuario: '@luchoocanovas', rubro: 'Finanzas', foto: 'assets/fotos/lubru-invierte.webp', redes: { instagram: 274, tiktok: 472, youtube: 135 } },
  { id: 'nanu-yael', nombre: 'Nanu Yael', usuario: '@nanu.yael', rubro: 'Humor · Lifestyle', foto: 'assets/fotos/nanu-yael.webp', redes: { instagram: 202, tiktok: 1800 }, encuadre: '50% 30%' },
  { id: 'matias-bottero', nombre: 'Matías Bottero', usuario: '@matiasbottero', rubro: 'Humor · Entrevistas', foto: 'assets/fotos/matias-bottero.webp', redes: { instagram: 694, youtube: 1700 } },
  { id: 'elnachetoo', nombre: 'Elnachetoo', usuario: '@elnachetoo', rubro: 'Humor', foto: 'assets/fotos/elnachetoo.webp', redes: { instagram: 342, tiktok: 1800, youtube: 4700 } },
  { id: 'tomex', nombre: 'Tomex', usuario: '@eltomex', rubro: 'Tecnología', foto: 'assets/fotos/tomex.webp', redes: { instagram: 195, tiktok: 976, youtube: 1800 } },
  { id: 'eve-vidal', nombre: 'Eve Vidal', usuario: '@evecocinaybienestar', rubro: 'Cocina · Lifestyle', foto: 'assets/fotos/eve-vidal.webp', redes: { instagram: 388, tiktok: 360, youtube: 40 }, encuadre: '50% 26%' },
  { id: 'nachano', nombre: 'Nachano', usuario: '@nachano', rubro: 'Entretenimiento · Regalos', foto: 'assets/fotos/nachano.webp', redes: { instagram: 4000, tiktok: 9600, youtube: 5000 } },
];

// Los combos: creadores en equipo. El primero es el del boceto del equipo comercial; los otros dos son sugeridos
// (ver LEEME). `nombre` es como se lee el combo; la comunidad sumada se calcula sola con las redes.
export const COMBOS = {
  titulo: 'Creadores en equipo.',
  bajada: 'Más de un perfil para sumar alcance, conversación e impacto.',
  lista: [
    { id: 'pia-cris-rena', nombre: 'Pía + Cris + Rena', creadores: ['pia-scarnato', 'cris-pierri', 'renata-blasevich'] },
    { id: 'youtubers', nombre: 'Pablo + Benja + Mariano', creadores: ['pablo-bruschi', 'benja-calero', 'mariano-bondar'] },
    { id: 'lifestyle', nombre: 'Martu + Fran + Brisa', creadores: ['martu-morales', 'fran-tita', 'yo-soy-brisa'] },
  ],
};

export const BENEFICIOS = {
  titulo: 'Diciembre viene con regalo.',
  filas: [
    { icono: 'etiqueta', titulo: 'Descuentos', bajada: 'Por contratación en combo.' },
    { icono: 'capas', titulo: 'Propuestas integrales', bajada: 'Contenido + pauta, en un solo plan.' },
    { icono: 'estrella', titulo: 'Oportunidades de temporada', bajada: 'Exclusivas para este diciembre.' },
  ],
};

export const CIERRE = {
  titulo: 'Este diciembre, abrimos las puertas de BIG.',
  pregunta: '¿Qué historia vamos a crear juntos con tu marca?',
  // las polaroids del árbol (de arriba hacia abajo: 1, 2, 3 y 4): Pelao arriba, después Juli y Pía, y el resto más o menos por alcance
  arbol: ['pelao-khe', 'juli-savioli', 'pia-scarnato', 'benja-calero', 'pablo-bruschi', 'nachano', 'martu-morales', 'los-arias-brothers', 'cris-pierri', 'matias-bottero'],
};
