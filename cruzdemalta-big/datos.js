// Los datos del deck «Cruz de Malta · Que dure». Es el único archivo de contenido: textos, playas, capitanes y contacto.
// Cada parada es una pantalla completa (como en Pelao Khe × Red Bull): un titular grande, una frase de acento en
// la serif del paquete, una bajada y, si hace falta, dos o tres puntos. Nada va dentro de un recuadro.
// Los capitanes son PLACEHOLDERS a pedido de Tomás (15/12/2026). Los candidatos están en el LEEME.

export const MARCA = {
  nombre: 'Cruz de Malta',
  // la paleta sale del packaging y del logo (materiales/web-marca); la playa suma el cielo, la arena y el sol
  estetica: {
    rojo: '#be1a32',
    hondo: '#8c1222',
    verde: '#17472b',
    faja: '#1f5a3a',
    bordo: '#7e1d30',
    papel: '#fffcf6',
    arena: '#f1e4cc',
    cielo: '#3f97df',
    celeste: '#bfe0f6',
    amanecer: '#f3b49c',
    noche: '#14213f',
    sol: '#f6c42b',
  },
};

export const CONTACTO = {
  mail: 'contacto@bigagency.com.ar',
  asunto: 'Cruz de Malta · Que dure',
};

// `titular` va en mayúsculas grandes; `acento`, en la serif roja/amarilla debajo; `puntos`: ícono, título y una línea
// El orden del deck sigue los tres pilares de la idea: el festival (un día, tres playas), los juegos (que no caiga,
// la ronda más larga y la montañita) y el mate (pasala y el agua). Después, los capitanes y el cierre.
// En la idea, los puntos son el índice: cada uno lleva a su capítulo (`ir`).
export const PANTALLAS = {
  idea: {
    titular: 'Que dure.',
    acento: 'Como la yerba: suave y duradero.',
    bajada: 'Un festival en la playa que va del amanecer a la noche, con el mate pasando de mano en mano.',
    puntos: [
      { icono: 'mapa', titulo: 'El festival', bajada: 'Tres playas, del amanecer a la noche.', ir: 'amanecer' },
      { icono: 'pelota', titulo: 'Los juegos', bajada: 'Que no caiga, la ronda y la montañita.', ir: 'juegos' },
      { icono: 'mate', titulo: 'El mate', bajada: 'Pasa de mano en mano. El agua, gratis.', ir: 'pasala' },
    ],
  },
  juegos: {
    titular: 'Que no caiga.',
    acento: 'Vóley en ronda.',
    bajada: 'Todos en círculo, una pelota y una sola regla. Probalo acá.',
  },
  ronda: {
    titular: 'La ronda más larga',
    acento: 'de la costa.',
    bajada: 'El último atardecer, toda la orilla en fila pasándose el mate de punta a punta. La filman los capitanes desde adentro.',
  },
  // la técnica de la montañita: la yerba de costado, para que el mate dure más (pedido de Tomás, 15/12)
  montanita: {
    titular: 'Mundial de la montañita.',
    acento: 'Gana la que más dura.',
    bajada: 'La técnica de siempre para que la yerba rinda, convertida en campeonato: una final por playa y un podio en el escenario.',
  },
  pasala: {
    titular: 'Pasala.',
    acento: 'Todo pasa de mano en mano.',
    bajada: 'En la playa nada es de nadie: la pelota, el protector, el balde, el termo y el mate van y vienen. Y el que pierde, ceba.',
    cosas: [
      { icono: 'pelota', nombre: 'La pelota' },
      { icono: 'protector', nombre: 'El protector' },
      { icono: 'balde', nombre: 'El balde' },
      { icono: 'termo', nombre: 'El termo' },
      { icono: 'mate', nombre: 'El mate' },
    ],
  },
  agua: {
    titular: 'El agua la ponemos nosotros.',
    acento: 'Para que el termo no se corte.',
    bajada: 'Recarga de agua a 75° en cada playa, gratis y sin comprar nada. La yerba está en la ronda, no en un stand.',
    grados: 75,
  },
  capitanes: {
    titular: 'Cada equipo,',
    acento: 'con su capitán.',
    bajada: 'Creadores de BIG arman su equipo con la gente de la playa, juegan y, si pierden, ceban. Lo cuentan desde adentro, como ya cuentan el mate.',
    // los reels que muestran el tono: pasan uno detrás del otro en el mismo teléfono (sin sonido)
    reels: [
      { id: 'DWmm57ckRHp', cuenta: 'berscarnato', titulo: 'POV: tu amigo el fantasma del mate' },
      { id: 'DZBD4dUvI43', cuenta: 'berscarnato', titulo: 'POV: tu amigo el fantasma del mate' },
      { id: 'DZSutYlRiu8', cuenta: 'berscarnato', titulo: 'POV: esa persona que quiere argentinizar a todo el mundo' },
    ],
  },
  hablamos: {
    titular: '¿Hablamos?',
    acento: 'Que dure todo el verano.',
  },
};

// las tres playas, una por momento del día. `playa` es el pin del mapa (trazos.js · PLAYAS)
export const MOMENTOS = [
  { id: 'amanecer', playa: 'chapadmalal', nombre: 'Chapadmalal', hora: 'Amanecer', icono: 'amanecer',
    titular: 'El primer mate.', acento: 'Chapadmalal, al amanecer.',
    bajada: 'El sol sale del mar y la ronda arranca en silencio.',
    puntos: [
      { icono: 'musica', titulo: 'Set acústico', bajada: 'Para escuchar sentado en la arena.' },
      { icono: 'olas', titulo: 'Surf y caminata', bajada: 'Con los primeros en llegar.' },
    ] },
  { id: 'tarde', playa: 'pinamar', nombre: 'Pinamar', hora: 'Tarde', icono: 'sol',
    titular: 'La tarde en los médanos.', acento: 'Pinamar, a pleno sol.',
    bajada: 'Los juegos, la ronda que no corta y la final de la montañita.',
    puntos: [
      { icono: 'pelota', titulo: 'Que no caiga', bajada: 'El vóley en ronda, con capitanes.' },
      { icono: 'montanita', titulo: 'Mundial de la montañita', bajada: 'La final de cada playa.' },
    ] },
  { id: 'noche', playa: 'mardelplata', nombre: 'Mar del Plata', hora: 'Noche', icono: 'estrella',
    titular: 'La fiesta.', acento: 'Mar del Plata, de noche.',
    bajada: 'El escenario grande, frente al mar, con el mate todavía pasando.',
    puntos: [
      { icono: 'micro', titulo: 'Los artistas', bajada: 'El cierre de cada fecha.' },
      { icono: 'mate', titulo: 'Entre tema y tema', bajada: 'El artista pasa un mate al público.' },
    ] },
];

// los capitanes: PLACEHOLDERS (sin nombres, usuarios ni cifras). `playa` reparte los 5 lugares entre las tres playas.
export const CAPITANES = [
  { id: 'c1', playa: 'chapadmalal' },
  { id: 'c2', playa: 'pinamar' },
  { id: 'c3', playa: 'pinamar' },
  { id: 'c4', playa: 'mardelplata' },
  { id: 'c5', playa: 'mardelplata' },
];
