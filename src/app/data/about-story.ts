import { PhotoTone } from '../components/photo';
import { PolaroidTone } from '../components/polaroid';
import { ImageAsset } from './models';
import { withThousands, workHoursSince } from './work-hours';

/** Foto del mosaico. focus: punto del recorte (object-position) si el de por defecto corta lo importante. */
export interface MosaicPhoto extends ImageAsset {
  focus?: string;
}

/** Hueco para una foto. Sin `photo` se ve el marcador de posición con el texto `label`. */
export interface PhotoSpot {
  label: string;
  tone: PhotoTone;
  height: number;
  photo?: ImageAsset;
  /** En Comida: plato de "La carta" al que corresponde la foto (se ilumina al pasar por él). */
  dish?: string;
}

/** Imagen decorativa colocada desde su esquina superior izquierda, en px sobre el diseño de 1440px. */
export interface StorySticker {
  src: string;
  /** Tamaño intrínseco del archivo. */
  width: number;
  height: number;
  displayWidth: number;
  displayHeight: number;
  left: number;
  top: number;
  /** Giro en grados alrededor de la esquina superior izquierda. */
  rotate: number;
}

/* ── G1 · Cultura ─────────────────────────────────────────────── */

export interface CultureCard {
  photo: PhotoSpot;
  caption: string;
  /** Ancho de la tarjeta y distancia desde arriba (los tamaños distintos dan el ritmo). */
  width: number;
  offsetTop: number;
}

export interface CultureContent {
  eyebrow: string;
  title: string;
  intro: string;
  /** El contador ("01 / 04") cuenta estas tarjetas; la coreografía prevé 6. */
  cards: CultureCard[];
  hint: string;
  /** En móvil la galería se desliza con el dedo. */
  hintMobile: string;
}

/** Foto de Cultura o Costumbres (PNG en images/sobre-mi/, tamaño real del archivo). */
const cultura = (file: string, alt: string, width: number, height: number) => ({
  src: `images/sobre-mi/cultura-${file}.png`,
  alt,
  width,
  height,
});

/**
 * Tarjetas de Cultura con las fotos de Sami. Ancho y alto siguen la proporción de cada foto
 * (recorte mínimo) y alternan verticales y horizontales a distintas alturas, como el diseño.
 * Alto máximo: 500px entre la distancia desde arriba y la foto, para que el pie no se corte en
 * pantallas de 900px de alto.
 */
const CULTURE_CARDS: CultureCard[] = [
  {
    photo: {
      label: 'Feria de Mataderos',
      tone: 'pink',
      height: 500,
      photo: cultura('feria', 'Samanta y su mamá frente al cartel fileteado de la Feria de Mataderos', 480, 640),
    },
    caption: 'Feria de Mataderos',
    width: 375,
    offsetTop: 0,
  },
  {
    photo: {
      label: 'Viaje de egresados',
      tone: 'teal',
      height: 360,
      photo: cultura('egresados', 'Samanta y sus compañeras con camperas iguales, sentadas en la nieve junto a un muñeco', 600, 450),
    },
    caption: 'Viaje de egresados',
    width: 480,
    offsetTop: 120,
  },
  {
    photo: {
      label: 'Mis quince',
      tone: 'yellow',
      height: 480,
      photo: cultura('quince', 'Samanta con vestido de fiesta de quince, entre sus abuelos', 899, 1599),
    },
    caption: 'La fiesta de quince',
    width: 280,
    offsetTop: 20,
  },
  {
    photo: {
      label: 'Minotauro',
      tone: 'pink',
      height: 390,
      photo: cultura('minotauro', 'Samanta al volante de un auto de juguete rojo llamado Minotauro, en un parque', 640, 480),
    },
    caption: 'A bordo del Minotauro',
    width: 520,
    offsetTop: 100,
  },
  {
    photo: {
      label: 'Mar del Plata',
      tone: 'orange',
      height: 440,
      photo: cultura('mar-del-plata', 'Samanta junto a uno de los lobos marinos de piedra de la rambla de Mar del Plata', 480, 640),
    },
    caption: 'Los lobos de Mar del Plata',
    width: 330,
    offsetTop: 40,
  },
  {
    photo: {
      label: 'Fernet',
      tone: 'orange',
      height: 360,
      photo: cultura('fernet', 'Una camioneta de Fernet Branca por la ruta, vista desde atrás', 604, 453),
    },
    caption: 'Fernet en la ruta',
    width: 480,
    offsetTop: 110,
  },
  {
    photo: {
      label: 'Fitito',
      tone: 'teal',
      height: 450,
      photo: cultura('fitito', 'Un Fiat 600 cargado de valijas en el techo, por la ruta', 480, 640),
    },
    caption: 'El fitito a la ruta',
    width: 340,
    offsetTop: 20,
  },
  {
    photo: {
      label: 'Palermo',
      tone: 'yellow',
      height: 460,
      photo: cultura('palermo', 'Samanta de noche frente a las letras de Palermo', 480, 640),
    },
    caption: 'Palermo de noche',
    width: 345,
    offsetTop: 40,
  },
];

export const CULTURE: CultureContent = {
  eyebrow: '01 · A — Cultura',
  title: 'Cultura',
  // PROPUESTA (pendiente de que Sami la confirme): reescrita para que hable de las fotos reales.
  // La del diseño era: "Una ciudad que se lee caminando: letras fileteadas en los carteles,
  // tango en la esquina y un colectivo para cada barrio."
  // No repite lo de Costumbres (el mate, la feria del domingo): aquí van lugares y celebraciones.
  intro:
    'Una cultura que se lee en sus lugares: una feria con cartel fileteado, una plaza de noche, los lobos de la costa y una fiesta de quince.',
  cards: CULTURE_CARDS,
  hint: 'Seguí bajando →',
  hintMobile: 'Deslizá →',
};

/* ── G2 · Comida ──────────────────────────────────────────────── */

export interface FoodContent {
  eyebrow: string;
  title: string;
  intro: string;
  /** `id` enlaza cada plato con su foto (`dish` de la foto). */
  menu: { heading: string; dishes: { id: string; name: string; note: string }[] };
  /** Columna central, la más lenta. */
  columnA: PhotoSpot[];
  /** Columna derecha, la más rápida. */
  columnB: PhotoSpot[];
  sticker: StorySticker;
}

/** Foto de La mesa (PNG en images/sobre-mi/, tamaño real del archivo). */
const mesa = (file: string, alt: string, width: number, height: number) => ({
  src: `images/sobre-mi/mesa-${file}.png`,
  alt,
  width,
  height,
});

/**
 * Columna central de Comida (340px de ancho). El alto de cada foto sigue su proporción natural,
 * así el recorte (object-fit: cover) es mínimo. Fotos de Sami.
 */
const FOOD_COLUMN_A: PhotoSpot[] = [
  {
    label: 'Asado',
    tone: 'orange',
    height: 500,
    dish: 'asado',
    photo: mesa('asado', 'Costillar de asado a la cruz sobre las brasas, con humo', 760, 1132),
  },
  {
    label: 'Medialunas y café',
    tone: 'surface',
    height: 255,
    dish: 'medialunas',
    photo: mesa('medialunas', 'Medialunas y café para llevar en una mesa de madera al sol', 640, 480),
  },
  {
    label: 'Empanadas',
    tone: 'surface',
    height: 375,
    dish: 'empanadas',
    photo: mesa('empanadas', 'Plato de empanadas al horno con repulgue', 480, 528),
  },
  {
    label: 'Familia',
    tone: 'pink',
    height: 255,
    photo: mesa('familia', 'La familia reunida alrededor de la mesa con una torta de cumpleaños', 760, 570),
  },
  {
    label: 'Alfajores artesanales',
    tone: 'yellow',
    height: 440,
    dish: 'alfajores',
    photo: mesa('alfajores', 'Caja de alfajores artesanales de chocolate de distintos sabores', 480, 640),
  },
];

/** Columna derecha de Comida (380px de ancho). */
const FOOD_COLUMN_B: PhotoSpot[] = [
  {
    label: 'Sobremesa',
    tone: 'pink',
    height: 285,
    photo: mesa('amigos', 'Amigos alrededor de una mesa larga, en plena sobremesa', 604, 453),
  },
  {
    label: 'Mariscada en Mar del Plata',
    tone: 'teal',
    height: 500,
    photo: mesa('mariscada', 'Tabla de mariscos con forma de pez y papas fritas, en Mar del Plata', 480, 640),
  },
  {
    label: 'Facturas',
    tone: 'surface',
    height: 285,
    photo: mesa('facturas', 'Dos facturas con crema pastelera sobre papel', 581, 434),
  },
  {
    label: 'Regalo de mamá',
    tone: 'yellow',
    height: 560,
    dish: 'alfajores',
    photo: mesa('alfajores-mama', 'Alfajores y un chimichurri con una nota escrita a mano: «Para Samy, amo mamá»', 360, 640),
  },
  {
    label: 'Milanesa napolitana',
    tone: 'orange',
    height: 440,
    dish: 'milanesa',
    photo: mesa('milanesa', 'Milanesa a la napolitana con jamón, queso y salsa de tomate', 640, 744),
  },
];

export const FOOD: FoodContent = {
  eyebrow: '01 · B — Comida',
  title: 'La mesa',
  intro:
    'En casa la comida era la excusa. Lo importante era quedarse: la sobremesa, el último mate, la discusión sobre quién hace mejor las empanadas.',
  menu: {
    heading: 'La carta de la casa',
    dishes: [
      { id: 'asado', name: 'Asado', note: 'domingo, 13 h' },
      { id: 'empanadas', name: 'Empanadas', note: 'al horno o fritas' },
      { id: 'medialunas', name: 'Medialunas', note: 'de manteca' },
      { id: 'alfajores', name: 'Alfajores', note: 'de maicena' },
      { id: 'milanesa', name: 'Milanesa', note: 'a la napolitana' },
    ],
  },
  // Cada columna lleva sus fotos dos veces: con el recorrido en sentido opuesto (A baja 800px,
  // B sube 1.000px) hacen falta ~2.000px (A) y ~2.900px (B) de fotos para no dejar huecos.
  // Las dos copias están a más de una pantalla de distancia: nunca se ven a la vez.
  columnA: [...FOOD_COLUMN_A, ...FOOD_COLUMN_A],
  columnB: [...FOOD_COLUMN_B, ...FOOD_COLUMN_B],
  sticker: {
    src: 'images/sobre-mi/empanada.png',
    width: 600,
    height: 600,
    displayWidth: 300,
    displayHeight: 318,
    // Medido desde el bloque de texto fijo (no desde la sección): va dentro de él.
    left: 164,
    top: 760,
    rotate: -12,
  },
};

/* ── G3 · Costumbres ──────────────────────────────────────────── */

export interface CustomsContent {
  eyebrow: string;
  title: string;
  /** El primero es el activo: lleva descripción. */
  items: { title: string; description?: string }[];
  /** Cartas de debajo del mazo, de la más baja a la más alta. */
  deck: DeckCard[];
  /** La carta de arriba (la 01), con su foto y su pie. */
  topCard: DeckCard & PhotoSpot;
  sticker: StorySticker;
}

/** Carta del mazo, colocada desde su esquina superior izquierda dentro del mazo. */
export interface DeckCard {
  tone: PhotoTone;
  left: number;
  top: number;
  rotate: number;
  /** Marcador de la foto y pie de la carta (se ven cuando la carta queda arriba). */
  label: string;
  name: string;
  photo?: ImageAsset;
  /** Parte de la foto que se ve si la carta la recorta (object-position). */
  position?: string;
}

export const CUSTOMS: CustomsContent = {
  eyebrow: '01 · C — Costumbres',
  title: 'Costumbres',
  items: [
    {
      title: 'El mate se comparte',
      description: 'Una sola bombilla, una ronda, y el que ceba no se queja.',
    },
    { title: 'Feria del domingo' },
    { title: 'Sobremesa eterna' },
    { title: 'Un cuarto de helado' },
  ],
  deck: [
    // De la más baja a la más alta: la 05 está debajo del todo.
    {
      tone: 'surface',
      left: 55,
      top: 35,
      rotate: -5,
      label: 'Un cuarto de helado',
      name: 'Un cuarto de helado',
      photo: cultura('helado', 'Un cuarto de helado de chocolate y crema con la cucharita roja', 384, 640),
    },
    {
      tone: 'pink',
      left: 70,
      top: 40,
      rotate: 9,
      label: 'Sobremesa eterna',
      name: 'Sobremesa eterna',
      photo: {
        src: 'images/sobre-mi/costumbres-sobremesa.png',
        alt: 'Familia y amigos alrededor de una mesa larga, saludando a la cámara',
        width: 900,
        height: 675,
      },
      // Horizontal en una carta casi cuadrada: se centra en la mesa.
      position: '45% 50%',
    },
    {
      tone: 'yellow',
      left: 50,
      top: 30,
      rotate: -7,
      label: 'Feria del domingo',
      name: 'Feria del domingo',
      photo: {
        src: 'images/sobre-mi/costumbres-feria.png',
        alt: 'Sami con una mujer frente al escenario de la Feria de Mataderos, en Buenos Aires',
        width: 480,
        height: 640,
      },
      // Vertical en una carta casi cuadrada: se ven las dos y el cartel de la feria.
      position: '50% 45%',
    },
  ],
  topCard: {
    label: 'Mate al sol',
    tone: 'teal',
    height: 460,
    left: 60,
    top: 40,
    rotate: -2,
    // Antes "Parque Centenario" (texto del diseño); no sabemos dónde es la foto real.
    name: 'Mate al sol',
    photo: cultura('mate', 'Samanta y una amiga tomando mate al sol en el parque', 640, 480),
    // La foto es horizontal y la carta casi cuadrada: se corre a la izquierda para que se vean las dos.
    position: '35% 50%',
  },
  sticker: {
    src: 'images/registro-pacientes/sticker-futbolista.png',
    width: 484,
    height: 484,
    displayWidth: 220,
    displayHeight: 220,
    left: 1190,
    top: 700,
    rotate: 8,
  },
};

/* ── T1 · 2017 ────────────────────────────────────────────────── */

export interface MoveContent {
  label: string;
  tag: string;
  year: string;
  from: { code: string; name: string };
  to: { code: string; name: string };
  intro: string;
  stats: { value: string; label: string }[];
}

export const MOVE: MoveContent = {
  label: 'Capítulo 02',
  tag: 'El cambio',
  year: '2017',
  from: { code: 'BUE', name: 'Buenos Aires' },
  to: { code: 'MAD', name: 'Madrid' },
  intro:
    'En 2017 me mudé a Madrid sin mi familia. Dos valijas y el termo en la mochila de mano.',
  stats: [
    // Distancia ortodrómica Ezeiza (EZE) → Barajas (MAD).
    { value: '10.085', label: 'kilómetros' },
    { value: '12 h', label: 'de vuelo' },
  ],
};

/* ── G4 · Madrid ──────────────────────────────────────────────── */

export interface MadridContent {
  headlineLeft: string;
  headlineRight: string;
  photo: PhotoSpot & { tag: string };
  /**
   * Cuadrícula de fotos pequeñas dentro del contenedor grande (decisión de Sami). Tiene `slots`
   * huecos; los que no tienen foto muestran un recuadro de color.
   */
  mosaic: { slots: number; photos: MosaicPhoto[] };
  /** Dos polaroids pequeñas sin pie, colocadas desde su esquina superior izquierda. */
  minis: {
    tone: PolaroidTone;
    left: number;
    top: number;
    rotate: number;
    width: number;
    photoHeight: number;
    photo?: ImageAsset;
  }[];
  text: string;
  years: string;
}

export const MADRID: MadridContent = {
  headlineLeft: 'Nueva ciudad,',
  headlineRight: 'mismo mate.',
  photo: {
    label: 'Foto · La familia en el Retiro, otoño 2017',
    tone: 'neutral',
    height: 600,
    tag: '02 — Madrid',
  },
  // Fotos de Sami (22/11/2026), pasadas a PNG con su orientación. 12 huecos: 6 × 2 en escritorio,
  // 3 × 4 en móvil. La Plaza Mayor quedó fuera porque ya está en el hero.
  mosaic: {
    slots: 12,
    photos: [
      { src: 'images/sobre-mi/madrid-noche-centro.png', alt: 'Sami caminando de noche por una calle del centro de Madrid, junto a una boca de metro', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-arco-cuchilleros.png', alt: 'Sami subiendo las escaleras del Arco de Cuchilleros, junto a Las Cuevas de Luis Candelas', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-sol-navidad.png', alt: 'Sami en la Puerta del Sol delante del árbol de Navidad iluminado', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-rio.png', alt: 'Sami de pie entre dos esferas de piedra, con una pasarela moderna sobre el río al fondo', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-edificio-centro.png', alt: 'Sami delante de un edificio histórico con cúpula y reloj en el centro de Madrid', width: 480, height: 640 },
      // Esquina de arriba a la derecha: la tapa en parte la polaroid del Palacio. Va el árbol, que arriba es casi todo cielo.
      { src: 'images/sobre-mi/madrid-arbol-navidad.png', alt: 'Sami de noche junto a un árbol de Navidad azul en una plaza mojada por la lluvia', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-paella.png', alt: 'Una paella de marisco con gambas y almejas en la paellera', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-pueblo-piedra.png', alt: 'Sami en una calle empedrada de un pueblo de piedra, bajo un arco de hiedra', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-jardin-estanque.png', alt: 'Sami apoyada en una valla junto a un estanque con fuentes y templetes', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-mirador.png', alt: 'Sami y un chico con los brazos abiertos en lo alto de un mirador, con bahías y montañas verdes detrás', width: 480, height: 640 },
      { src: 'images/sobre-mi/madrid-perro-pinar.png', alt: 'Sami agachada en un pinar, abrazando a un perro marrón y blanco', width: 640, height: 480, focus: '28% 50%' },
      { src: 'images/sobre-mi/madrid-superman.png', alt: 'Sami posando junto a una figura de Superman de tamaño real', width: 480, height: 640 },
    ],
  },
  minis: [
    // Vertical, como la del Palacio Real, para que entre la foto de la graduación de pie.
    {
      tone: 'teal',
      left: 70,
      top: 700,
      rotate: -8,
      width: 180,
      photoHeight: 220,
      photo: {
        src: 'images/sobre-mi/madrid-graduacion.png',
        alt: 'Sami en su graduación, con vestido rojo y la beca azul de CESUR',
        width: 480,
        height: 640,
      },
    },
    // Vertical (antes 200 × 150) para que entre la foto del Palacio Real de pie.
    {
      tone: 'orange',
      left: 1170,
      top: 300,
      rotate: 6,
      width: 200,
      photoHeight: 250,
      photo: {
        src: 'images/sobre-mi/madrid-palacio.png',
        alt: 'Samanta sentada de noche frente al Palacio Real de Madrid iluminado',
        width: 600,
        height: 800,
      },
    },
  ],
  text: 'El primer invierno fue largo. Aprendí a decir «vale», a cenar a las diez y que el dulce de leche se compra en tiendas latinas.',
  years: '2017 — 2023',
};

/* ── G5 · 2023 ────────────────────────────────────────────────── */

export interface CodeStep {
  /** `done`: ya pasó · `current`: el que se está viendo · `next`: lo que viene. */
  state: 'done' | 'current' | 'next';
  when: string;
  title: string;
  description?: string;
  /** Recuadro de captura con su texto; `code` es oscuro y `browser` imita una ventana. */
  capture?: { label: string; kind: 'code' | 'browser'; code?: CodeToken[][]; image?: ImageAsset };
}

/** Un trozo de una línea de código y su color (sin `kind`, el color normal del texto). */
export interface CodeToken {
  text: string;
  kind?: 'comment' | 'tag' | 'string' | 'function';
}

export interface CodeStat {
  /** Texto final, tal como se ve sin animación. */
  value: string;
  label: string;
  /** Si se indica, la cifra cuenta de 0 a este número al aparecer ("+2.400" → 2400). */
  count?: number;
  /** Lo que va delante de la cifra mientras cuenta ("+"). */
  prefix?: string;
  /** Si es true, la cifra da una vuelta completa al aparecer (el ∞). */
  spin?: boolean;
}

export interface CodeContent {
  label: string;
  tag: string;
  year: string;
  /** Año desde el que cuenta «2023» al aparecer. */
  countFrom: number;
  intro: string;
  stats: CodeStat[];
  steps: CodeStep[];
}

/**
 * Horas de código desde que Sami empezó a trabajar en desarrollo (septiembre de 2023), de lunes
 * a viernes a 8,5 h, restando ~32 días libres al año (vacaciones y festivos). Se recalcula cada
 * vez que se abre la página, así que crece sola.
 */
const CODE_HOURS = workHoursSince(new Date(2023, 8, 1), { hoursPerDay: 8.5, daysOffPerYear: 32 });

export const CODE: CodeContent = {
  label: 'Capítulo 03',
  tag: 'Código',
  year: '2023',
  countFrom: 2017,
  intro:
    'Me hice desarrolladora frontend. Estudié y trabajé muy fuerte, de noche y los fines de semana, hasta que el código empezó a sentirse como casa.',
  stats: [
    { value: `+${withThousands(CODE_HOURS)}`, label: 'horas de código', count: CODE_HOURS, prefix: '+' },
    { value: '3', label: 'proyectos en producción', count: 3 },
    { value: '∞', label: 'mates cebados', spin: true },
  ],
  steps: [
    {
      state: 'done',
      when: 'Septiembre 2022',
      title: 'Primer «Hola, mundo»',
      description: 'Empecé el grado superior de Desarrollo de aplicaciones Web en CESUR, mientras trabajaba: HTML, CSS y JavaScript.',
      // No es el ejercicio real (Sami no lo conserva): un «Hola, mundo» de HTML y JavaScript, lo que
      // cuenta el texto del grado superior. Por eso la etiqueta no dice «Captura».
      capture: {
        label: 'Así empezó todo',
        kind: 'code',
        code: [
          [{ text: '<!-- mi-primera-pagina.html -->', kind: 'comment' }],
          [{ text: '<h1>', kind: 'tag' }, { text: 'Hola, mundo' }, { text: '</h1>', kind: 'tag' }],
          [{ text: '<script>', kind: 'tag' }],
          [{ text: '  console.' }, { text: 'log', kind: 'function' }, { text: '(' }, { text: "'Hola, mundo'", kind: 'string' }, { text: ');' }],
          [{ text: '</script>', kind: 'tag' }],
        ],
      },
    },
    // Camino real según Sami (confirmado el 08/12/2026): grado superior en CESUR de septiembre de 2022
    // a 2024, mientras trabajaba; primer trabajo en septiembre de 2023 en el sector sanitario, y hoy soporte. La empresa no se nombra.
    {
      state: 'current',
      when: 'Septiembre 2023',
      title: 'Primer trabajo: sector sanitario',
      description: 'Registro Federado de Pacientes: el frontend en Angular, dentro de un equipo grande.',
      // La misma pantalla que la portada de su case study.
      capture: {
        label: 'Captura · Registro Federado de Pacientes',
        kind: 'browser',
        image: {
          src: 'images/registro-pacientes/hero.png',
          alt: 'Gestión de pacientes del Registro Federado: listado con identificador de paciente, estado activo o inactivo, comunidad de registro y fecha',
          width: 1160,
          height: 620,
        },
      },
    },
    { state: 'next', when: '2024 – 2025', title: 'Creciendo en el sector sanitario' },
    {
      state: 'next',
      when: 'Hoy',
      title: 'Soporte en el sector sanitario',
      description:
        'Doy soporte a una aplicación del sector sanitario, sobre todo en la parte de backend, y administro Jira.',
    },
  ],
};

/* ── S7 · Hoy ─────────────────────────────────────────────────── */

export interface TodayContent {
  eyebrow: string;
  statement: string;
  cta: string;
  hint: string;
  sticker: StorySticker;
}

export const TODAY: TodayContent = {
  eyebrow: 'Epílogo',
  statement:
    'Hoy escribo frontend como se arma un buen asado: sin apuro, con buen fuego y pensado para compartir.',
  cta: 'Ver mis proyectos',
  hint: 'o mejor, charlemos con unos mates ↓',
  sticker: {
    src: 'images/sobre-mi/quebrada.png',
    width: 600,
    height: 600,
    displayWidth: 260,
    displayHeight: 260,
    left: 1130,
    top: 520,
    rotate: -8,
  },
};
