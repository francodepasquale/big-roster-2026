// Los datos del deck Sedal × BIG «Una línea por mes». Es el único archivo de contenido.
// Todo sale del deck del equipo (materiales/base-original/datos.js e index.html): textos acortados y reordenados,
// nada inventado. Seguidores a noviembre de 2026; líneas y fórmulas de las fichas públicas de Sedal en Farmacity y
// Carrefour Argentina (diciembre de 2026). Las afinidades creadora-línea y el calendario son una propuesta de BIG.

export const MARCA = {
  nombre: 'Sedal',
  campana: 'Una línea por mes',
  // La estética de Sedal: cada línea tiene su color de pack, y la página toma el color de la línea que se está viendo
  // (fondo plano en un tono muy claro y el título gigante en un tono hondo, como la referencia de Lunéa).
  // El magenta del logo es el color de la marca cuando no hay una línea en foco.
  estetica: { marca: '#e0287a', tinta: '#2a0a24' },
};

export const CONTACTO = {
  mail: 'contacto@bigagency.com.ar',
  instagram: { usuario: '@bigagencyar', url: 'https://instagram.com/bigagencyar' },
  web: { nombre: 'bigagency.com.ar', url: 'https://www.bigagency.com.ar/' },
  asunto: 'Sedal × BIG · Una línea por mes',
};

// Las ocho líneas de Sedal en Argentina. `img`: el pack real (assets/sedal), con el que se arma el frasco 3D.
// `c`: el color del pack; `t`: el color del texto sobre ese color (los dos, del deck del equipo).
export const LINEAS = [
  { id: 'ceramidas', n: 'Ceramidas', k: 'Cera-Gloss Complex', i: 'Ceramidas, retinol y colágeno', d: 'Fuerza y brillo espejado.', c: '#f2479a', t: '#ffffff', img: 'ceramidas.webp' },
  { id: 'mega', n: 'Mega Crecimiento', k: '2% Dynoxidil + Ceramidas', i: 'Ceramidas Crecimiento Complex', d: 'Hasta 5 veces más volumen y menos caída por quiebre.', c: '#a56bd6', t: '#ffffff', img: 'mega.webp' },
  { id: 'seda', n: 'Toque de Seda', k: 'Amino-Silk Complex', i: 'Proteína de seda, óleo de argán y vitamina E', d: '100 horas de suavidad en 1 minuto.', c: '#f6b80c', t: '#2b1c00', img: 'balance.webp' },
  { id: 'luminous', n: 'Luminous UV', k: '2% Glycol + Vitamina C', i: 'Vitamina C Complex', d: 'Luminosidad y reparación del daño del sol.', c: '#f6a3bd', t: '#3a0a2e', img: 'luminous.webp' },
  { id: 'rizos', n: 'Rizos Definidos', k: 'Nutri-Oil Complex', i: 'Óleo de coco, elastina y provitamina B5', d: 'Rulos definidos y frizz bajo control.', c: '#1fbfa6', t: '#04302a', img: 'rizos.webp' },
  { id: 'liso', n: 'Liso Perfecto', k: 'Keratin-Align Complex', i: 'Óleo de macadamia, vitamina C y proteína de seda', d: 'Lacio, suave y con brillo.', c: '#c21db4', t: '#ffffff', img: 'liso.webp' },
  { id: 'restauracion', n: 'Restauración Instantánea', k: 'Peptide-Repair Complex', i: 'Óleo de almendra, vitamina C y péptidos', d: 'Repara el daño visible desde el primer lavado.', c: '#f2622e', t: '#ffffff', img: 'restauracion.webp' },
  { id: 'hialuronico', n: 'Hialurónico + Vitamina A', k: 'Sedal Care+', i: 'Ingredientes de skincare, ahora en el pelo', d: 'Hidratación profunda y frizz controlado por 24 horas.', c: '#cfe3f6', t: '#14304a', img: 'hialuronico.webp', my: '33%' },
];

// Las doce creadoras. `tot`: seguidores sumados (Instagram, TikTok y YouTube); `af`: la línea sugerida; `p`: la idea
// para esa línea; `clip`: un video vertical suyo (assets/video); `pos`: el encuadre de la foto.
export const ROSTER = [
  { id: 'juli', n: 'Juli Savioli', r: 'Humor, música y actuación', f: 'juli-savioli.webp', tot: 12381000, pos: '50% 18%',
    redes: [['instagram', '2,5 M', 'https://www.instagram.com/julisavioli/'], ['tiktok', '8,9 M', 'https://www.tiktok.com/@julisavioli'], ['youtube', '981 K', 'https://www.youtube.com/@julisaviolioficial']],
    b: 'Cantante, actriz y doblajista de Mar del Plata. Hace humor, parodias y personajes.',
    af: 'mega', p: 'Ya hizo humor sobre la caída del pelo. Un sketch con sus personajes y Mega Crecimiento como cierre.' },
  { id: 'pia', n: 'Pía Scarnato', r: 'Humor y lifestyle', f: 'pia-scarnato.webp', clip: 'pia-scarnato.mp4', tot: 4193000, pos: '50% 22%',
    redes: [['instagram', '1,1 M', 'https://www.instagram.com/piascarnato/'], ['tiktok', '2,1 M', 'https://www.tiktok.com/@piascarnato.ok'], ['youtube', '993 K', 'https://www.youtube.com/@piascarnato']],
    b: 'Sketches de comedia sobre situaciones cotidianas y vlogs con amigas.',
    af: 'restauracion', p: 'Vlog de cambio de look en la peluquería, con Restauración Instantánea para el cuidado posterior.' },
  { id: 'dulce', n: 'Dulce Pink', r: 'Humor y belleza', f: 'dulce-pink.webp', clip: 'dulce-pink.mp4', tot: 3500000, pos: '50% 20%',
    redes: [['tiktok', '3,5 M', 'https://www.tiktok.com/@_dulcepink_']],
    b: 'Tips de maquillaje, recetas y día a día con humor sarcástico. Su comunidad es «La Manada».',
    af: 'liso', p: 'Tips de belleza con su humor de siempre, con la comunidad eligiendo el peinado de la semana.' },
  { id: 'brisa', n: 'Yo Soy Brisa', r: 'Humor y música', f: 'yo-soy-brisa.webp', clip: 'yo-soy-brisa.mp4', tot: 2867000, pos: '50% 20%',
    redes: [['instagram', '771 K', 'https://www.instagram.com/yosoybrisaa/'], ['tiktok', '1,5 M', 'https://www.tiktok.com/@yosoybrisaa'], ['youtube', '596 K', 'https://www.youtube.com/@Yosoybrisaa']],
    b: 'Humor y música. Canta, hace reír y suma a su familia a los videos.',
    af: 'restauracion', p: 'Ya se tiñó el pelo frente a cámara. El paso siguiente es mostrar el cuidado del pelo después del color.' },
  { id: 'renata', n: 'Renata Blasevich', r: 'Humor y storytelling', f: 'renata-blasevich.webp', clip: 'renata-blasevich.mp4', tot: 2629000, pos: '50% 26%',
    redes: [['instagram', '329 K', 'https://www.instagram.com/renatablasevich/'], ['tiktok', '2,3 M', 'https://www.tiktok.com/@renatablasevich']],
    b: 'Actriz y creadora. Comedia y storytelling sobre vínculos y la vida diaria.',
    af: 'hialuronico', p: 'Ya recomienda productos de skincare en sus redes. La línea Care+ lleva esos ingredientes al pelo.' },
  { id: 'agustina', n: 'Agustina Cambra', r: 'Música y lifestyle', f: 'agustina-cambra.webp', clip: 'agustina-cambra.mp4', tot: 2043300, pos: '50% 20%',
    redes: [['instagram', '35,3 K', 'https://www.instagram.com/agusfc_/'], ['tiktok', '2 M', 'https://www.tiktok.com/@m.agusfc'], ['youtube', '8 K', 'https://www.youtube.com/@M.agusfc']],
    b: 'Cantante, actriz, bailarina y modelo, de Carlos Paz. Graba sus propios videoclips.',
    af: 'seda', p: 'Días de rodaje y videoclips con el pelo listo en un minuto: Toque de Seda en su rutina de artista.' },
  { id: 'domi', n: 'Domi Faena', r: 'Baile y GRWM', f: 'domi-faena.webp', tot: 1056000, pos: '50% 25%',
    redes: [['instagram', '534 K', 'https://www.instagram.com/domifaena/'], ['tiktok', '522 K', 'https://www.tiktok.com/@domifaenaa']],
    b: 'Bailes, GRWM y videos con filtros. TikTok es su red más fuerte.',
    af: 'liso', p: 'GRWM con música y coreografía: el lacio que se mantiene hasta el final del baile.' },
  { id: 'pauli', n: 'Pauli Vetrano', r: 'Actriz y streaming', f: 'pauli-vetrano.webp', tot: 774000, pos: '50% 20%',
    redes: [['tiktok', '774 K', 'https://www.tiktok.com/@paulinavetrano']],
    b: 'Actriz, modelo y creadora. Forma parte de un programa de streaming.',
    af: 'seda', p: 'La previa antes de salir al aire en su programa de streaming: suavidad y cero frizz en un minuto.' },
  { id: 'inez', n: 'Inez', r: 'Lifestyle y moda', f: 'inez.webp', tot: 588000, pos: '50% 22%',
    redes: [['tiktok', '588 K', 'https://www.tiktok.com/@inezzzzzita']],
    b: 'Lifestyle, viajes y moda, con un tono espontáneo. Muestra los planes con su novia.',
    af: 'hialuronico', p: 'Rutinas de cuidado compartidas en pareja y en viaje, con hidratación para todo tipo de pelo.' },
  { id: 'feli', n: 'Feli Peschi', r: 'Humor y lifestyle', f: 'feli-peschi.webp', clip: 'feli-peschi.mp4', tot: 583000, pos: '50% 30%',
    redes: [['instagram', '288 K', 'https://www.instagram.com/felipeschi1'], ['tiktok', '295 K', 'https://www.tiktok.com/@felipeschi1']],
    b: 'Humor y lifestyle. Graba GRWM para sus salidas y eventos.',
    af: 'ceramidas', p: 'GRWM para fiestas y egresados, con el brillo de Ceramidas como último paso antes de la foto.' },
  { id: 'mumy', n: 'Mumy', r: 'Lifestyle y viajes', f: 'mumy.webp', tot: 538000, pos: '50% 22%',
    redes: [['tiktok', '538 K', 'https://www.tiktok.com/@mumyratibel']],
    b: 'Lifestyle, viajes y experiencias. Muestra los planes con su novia.',
    af: 'luminous', p: 'Viajes y planes de verano, con Luminous UV en el bolso de playa.' },
  { id: 'morena', n: 'Morena', r: 'Belleza y maquillaje', f: 'morena.webp', clip: 'morena.mp4', tot: 244000, pos: '50% 18%',
    redes: [['instagram', '92 K', 'https://www.instagram.com/morena'], ['tiktok', '148 K', 'https://www.tiktok.com/@morena'], ['youtube', '4 K', 'https://www.youtube.com/@MorenaMusicOficial']],
    b: 'Belleza y maquillaje, con tutoriales paso a paso. También canta.',
    af: 'rizos', p: 'Rutina de definición de rulos paso a paso, en el mismo formato de tutorial que usa para el maquillaje.' },
];

// Los seis formatos. `k`: el objetivo; `l`: las líneas que mejor se lucen; `e`: lo que incluye; `cr`: creadoras sugeridas.
export const FORMATOS = [
  { id: 'grwm', icono: 'chispas', t: 'GRWM con Sedal', k: 'Consideración', l: ['ceramidas', 'liso', 'seda'],
    d: 'La creadora se prepara para un evento y el producto aparece en el paso a paso: uso real y resultado.',
    e: [['video', 'Reel o TikTok de 45 a 60 s'], ['celular', 'Stories con link'], ['megafono', 'Versión para pauta']], cr: ['feli', 'domi', 'dulce'] },
  { id: 'antes', icono: 'repetir', t: 'Antes y después', k: 'Prueba de producto', l: ['mega', 'restauracion', 'rizos'],
    d: 'Un cambio visible, en una transición o en pantalla dividida. Ideal para volumen, reparación y definición.',
    e: [['claqueta', 'Transición en un plano'], ['calendario', 'Seguimiento de 30 días'], ['micro', 'Testimonio a cámara']], cr: ['morena', 'pia', 'brisa'] },
  { id: 'sketch', icono: 'risa', t: 'Sketch de humor', k: 'Alcance', l: ['mega', 'hialuronico', 'liso'],
    d: 'El frizz, la humedad, el corte que salió mal: el pelo como protagonista. El producto resuelve el final.',
    e: [['diario', 'Guion aprobado por la marca'], ['mascaras', 'Personajes propios'], ['dupla', 'Publicación en colaboración']], cr: ['juli', 'renata', 'dulce'] },
  { id: 'trend', icono: 'musica', t: 'Trend de baile', k: 'Viralidad', l: ['luminous', 'ceramidas', 'seda'],
    d: 'Una coreografía o un audio pensado para replicarse, con el movimiento del pelo como gesto central.',
    e: [['musica', 'Coreografía y audio'], ['creadores', 'Réplicas de la comunidad'], ['megafono', 'Refuerzo con pauta']], cr: ['dulce', 'domi', 'agustina'] },
  { id: 'vlog', icono: 'video', t: 'Vlog de peluquería', k: 'Engagement', l: ['restauracion', 'mega', 'liso'],
    d: 'Un día completo de cambio de look, del salón a la calle. Largo en YouTube, con cortes para TikTok y Reels.',
    e: [['youtube', 'Video largo en YouTube'], ['celular', 'Cortes verticales'], ['estrella', 'Integración de marca']], cr: ['pia', 'juli', 'pauli'] },
  { id: 'duo', icono: 'dupla', t: 'Contenido en dupla', k: 'Comunidad', l: ['luminous', 'hialuronico', 'rizos'],
    d: 'Rutinas compartidas, viajes y desafíos entre dos creadoras: dos comunidades en una misma pieza.',
    e: [['dupla', 'Piezas en colaboración'], ['medalla', 'Desafíos entre creadoras'], ['avion', 'Viajes y planes']], cr: ['inez', 'mumy', 'feli'] },
];

// El calendario 2027: una línea foco por mes, con un momento y tres creadoras.
export const CALENDARIO = [
  { m: 'Ene', t: 'Verano y sol', d: 'Pileta, playa y viajes: el pelo expuesto al sol y al cloro.', l: 'luminous', cr: ['mumy', 'feli', 'domi'] },
  { m: 'Feb', t: 'Humedad y vacaciones', d: 'La humedad del verano y el frizz. San Valentín, el 14.', l: 'rizos', cr: ['morena', 'inez', 'domi'] },
  { m: 'Mar', t: 'Vuelta a la rutina', d: 'Reparar el daño del verano. Día de la Mujer, el 8.', l: 'restauracion', cr: ['pia', 'brisa', 'renata'] },
  { m: 'Abr', t: 'Cambio de temporada', d: 'Cambios de look de otoño y vuelta a la oficina y a la facultad.', l: 'ceramidas', cr: ['feli', 'dulce', 'pauli'] },
  { m: 'May', t: 'Hot Sale', d: 'Tráfico al e-commerce y a los retailers con códigos por creadora.', l: 'mega', cr: ['juli', 'brisa', 'pia'] },
  { m: 'Jun', t: 'Invierno', d: 'Gorros, calefacción y estática: suavidad y control del frizz.', l: 'seda', cr: ['agustina', 'pauli', 'domi'] },
  { m: 'Jul', t: 'Vacaciones de invierno', d: 'Viajes y planes. Día del Amigo, el 20: ideal para contenido en dupla.', l: 'hialuronico', cr: ['inez', 'mumy', 'renata'] },
  { m: 'Ago', t: 'Rutina de cuidado', d: 'Ingredientes de skincare en el pelo: hidratación en pleno invierno.', l: 'hialuronico', cr: ['renata', 'agustina', 'morena'] },
  { m: 'Sep', t: 'Primavera', d: 'Día de la Primavera y del Estudiante, el 21. Pelo con brillo para salir.', l: 'ceramidas', cr: ['dulce', 'feli', 'domi'] },
  { m: 'Oct', t: 'Día de la Madre', d: 'El 17. Contenido entre madres e hijas y packs para regalar.', l: 'restauracion', cr: ['brisa', 'dulce', 'pauli'] },
  { m: 'Nov', t: 'Cyber Monday y egresados', d: 'Conversión online y peinados para fiestas de egresados.', l: 'liso', cr: ['domi', 'feli', 'juli'] },
  { m: 'Dic', t: 'Fiestas', d: 'GRWM para Navidad y Año Nuevo, el momento de mayor producción del año.', l: 'mega', cr: ['juli', 'agustina', 'morena'] },
];

// El proceso de cada mes: seis etapas, cada una con un responsable, un entregable y una fecha.
export const PASOS = [
  { icono: 'diario', t: 'Brief y objetivos', d: 'Objetivos por línea, audiencias, fechas e inversión.' },
  { icono: 'creadores', t: 'Squad por línea', d: 'Cada creadora en la línea con mayor afinidad.' },
  { icono: 'calendario', t: 'Plan de contenidos', d: 'El mes o el semestre, con formatos, fechas y mensajes.' },
  { icono: 'claqueta', t: 'Producción y aprobación', d: 'En nuestro estudio o en locación. Guion y pieza, aprobados por la marca.' },
  { icono: 'megafono', t: 'Publicación y pauta', d: 'En fecha, y las piezas que mejor rinden, con paid media.' },
  { icono: 'plan', t: 'Reporte mensual', d: 'Alcance, interacción, costos y aprendizajes, con un cierre semestral.' },
];

// BIG: la agencia, sus números (según bigagency.com.ar) y las marcas que confiaron.
export const BIG = {
  bajada: 'Agencia de influencer marketing y representación de talentos, de la estrategia al reporte. Desde Buenos Aires y Madrid.',
  numeros: [
    { n: 3150, pre: '+', suf: '', t: 'campañas realizadas' },
    { n: 233, pre: '+', suf: ' M', t: 'de alcance acumulado' },
    { n: 520, pre: '+', suf: '', t: 'marcas acompañadas' },
  ],
  unilever: { texto: 'Ya trabajamos con Dove, Axe y Cif, marcas de Unilever.', logos: [['Dove', 'dove.webp'], ['Axe', 'axe.webp'], ['Cif', 'cif.webp']] },
  // Head & Shoulders queda afuera: compite con Sedal en shampoo (en el deck del equipo, MOSTRAR_COMPETENCIA = false)
  marcas: [['PedidosYa', 'pedidosya.webp'], ['Mercado Libre', 'mercado-libre.webp'], ['Spotify', 'spotify.webp'], ['Disney', 'disney.webp'],
    ['Uber', 'uber.webp'], ['Prime Video', 'prime-video.webp'], ['Mercado Pago', 'mercado-pago.webp'], ['Beldent', 'beldent.png'], ['Old Spice', 'old-spice.webp'],
    ['DiDi', 'didi.webp'], ['CapCut', 'capcut.webp'], ['Cinemark', 'cinemark.webp'], ['BYD', 'byd.webp'], ['Temu', 'temu.webp'], ['Universal Music', 'universal-music.webp'], ['Virgin Music', 'virgin-music.webp']],
};

export const CIERRE = {
  titulo: 'Conversemos.',
  bajada: 'Una reunión para conocer los objetivos de Sedal para 2027 y definir juntos la modalidad de trabajo.',
};

// Los títulos gigantes del fondo (detrás del frasco, como el nombre de la marca en la referencia de Lunéa). En minúscula,
// como el logo de Sedal. En líneas, creadoras, formatos y calendario cambian con lo que se elige (app.js).
export const GIGANTES = {
  idea: ['sedal'],
  proceso: ['tiempo', 'y orden'],
  hablamos: ['conversemos'],
};
