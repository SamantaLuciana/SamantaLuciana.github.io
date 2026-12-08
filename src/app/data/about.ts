import { ImageAsset } from './models';
import { PolaroidTone } from '../components/polaroid';

/** Sticker colocado sobre el escenario de 1440px, medido desde su esquina superior izquierda. */
export interface CollageSticker {
  src: string;
  /** Tamaño intrínseco del archivo. */
  width: number;
  height: number;
  /** Tamaño con el que se muestra, en px. La imagen se recorta (`cover`) a esta caja. */
  displayWidth: number;
  displayHeight: number;
  left: number;
  top: number;
  /** Giro en grados alrededor de la esquina superior izquierda. */
  rotate: number;
}

/** Polaroid colocada sobre el escenario de 1440px del hero. */
export interface CollagePolaroid {
  label: string;
  caption: string;
  tone: PolaroidTone;
  /** Posición de la esquina superior izquierda, en px sobre el diseño de 1440px. */
  left: number;
  top: number;
  /** Giro en grados alrededor de esa esquina. */
  rotate: number;
  width: number;
  photoHeight: number;
  inset: number;
  chin: number;
  /** Foto real. Sin ella se muestra el marcador de posición. */
  photo?: ImageAsset;
  /** Carga con prioridad: la foto más grande al entrar, en escritorio (El Palomar) o en móvil (Madrid). */
  priority?: boolean;
  /** Velocidad al hacer scroll (0,6 a 1,4): cuanto mayor, más sube; así se separan. */
  speed: number;
  /**
   * Móvil (≤ 1023px), medidas exactas del artboard «Sobre mí — Móvil» de Paper (390px).
   * Sin `mobile`, la polaroid no se muestra en móvil (el diseño móvil tiene tres).
   */
  mobile?: { left: number; top: number; rotate: number; width: number; photoHeight: number; chin: number };
}

/** Portada de un capítulo: etiqueta, título grande, introducción y subíndice. */
export interface ChapterCoverContent {
  /** Id de la sección, para poder bajar a ella desde el índice. */
  id: string;
  label: string;
  years: string;
  titleLines: string[];
  intro: string;
  /** Subíndice con los temas del capítulo; cada chip lleva a la sección con ese id. */
  chips: { label: string; target: string }[];
  /** Posición de la chip activa. */
  activeChip: number;
  sticker: CollageSticker;
}

export interface AboutHeroContent {
  eyebrow: string;
  titleLines: string[];
  intro: string;
  /** Capítulos que se anuncian abajo a la derecha; cada uno lleva a la sección con ese id. */
  index: { label: string; target: string }[];
  polaroids: CollagePolaroid[];
  /** Sticker suelto junto al collage. */
  sticker: CollageSticker;
}

export const ABOUT_CHAPTER_1: ChapterCoverContent = {
  id: 'capitulo-1',
  label: 'Capítulo 01',
  years: '1990 — 2017',
  titleLines: ['Buenos', 'Aires.'],
  intro:
    'Crecí entre colectivos, ferias de domingo y sobremesas que duraban más que la comida. Todo lo que sé de compartir lo aprendí acá.',
  chips: [
    { label: 'A · Cultura', target: 'cultura' },
    { label: 'B · Comida', target: 'comida' },
    { label: 'C · Costumbres', target: 'costumbres' },
  ],
  activeChip: 0,
  sticker: {
    src: 'images/marquee-acordeon.png',
    width: 424,
    height: 424,
    displayWidth: 260,
    displayHeight: 260,
    left: 1080,
    top: 200,
    rotate: -10,
  },
};

export const ABOUT_HERO: AboutHeroContent = {
  eyebrow: '002 — Sobre mí',
  titleLines: ['Una argentina', 'en Madrid.'],
  intro:
    'Tres capítulos, muchas fotos y un mate siempre cerca. Esta es la historia de cómo llegué a escribir frontend.',
  index: [
    { label: '01 Buenos Aires', target: 'capitulo-1' },
    { label: '02 Madrid', target: 'capitulo-2' },
    { label: '03 Código', target: 'capitulo-3' },
  ],
  polaroids: [
    {
      label: 'Foto · Primer día de cole',
      caption: 'Haedo, 1995',
      photo: {
        src: 'images/sobre-mi/hero-haedo.png',
        alt: 'Sami de niña, con el pelo rizado y el guardapolvo a cuadros con su nombre bordado, en la foto del colegio',
        width: 360,
        height: 480,
      },
      tone: 'yellow',
      left: 700,
      top: 200,
      rotate: -6,
      width: 200,
      photoHeight: 200,
      inset: 10,
      chin: 40,
      speed: 1.1,
    },
    {
      label: 'Foto · Sami en La Boca',
      caption: 'El Palomar',
      photo: {
        src: 'images/sobre-mi/hero-el-palomar.png',
        alt: 'Sami delante de un mural enorme que dice «En el oeste está el agite», en El Palomar',
        width: 472,
        height: 630,
      },
      priority: true,
      tone: 'teal',
      left: 920,
      top: 150,
      rotate: -9,
      width: 260,
      photoHeight: 290,
      inset: 12,
      chin: 44,
      speed: 1.4,
      mobile: { left: 40, top: 120, rotate: -8, width: 140, photoHeight: 150, chin: 30 },
    },
    {
      label: 'Foto · Con la abuela',
      caption: 'Madrid',
      photo: {
        src: 'images/sobre-mi/hero-madrid.png',
        alt: 'Sami junto a una mujer en la Plaza Mayor de Madrid, con la Casa de la Panadería al fondo',
        width: 412,
        height: 550,
      },
      priority: true,
      tone: 'orange',
      left: 1150,
      top: 250,
      rotate: 7,
      width: 230,
      photoHeight: 250,
      inset: 12,
      chin: 44,
      speed: 0.8,
      mobile: { left: 160, top: 100, rotate: 6, width: 150, photoHeight: 160, chin: 30 },
    },
    {
      label: 'Foto · Barajas, 2017',
      caption: 'Chamartín',
      photo: {
        src: 'images/sobre-mi/hero-chamartin.png',
        alt: 'Sami en la estación de Chamartín, delante de una pared de carteles rojos y azules con nombres de estaciones de metro',
        width: 392,
        height: 424,
      },
      tone: 'neutral',
      left: 1010,
      top: 500,
      rotate: 4,
      width: 220,
      photoHeight: 200,
      inset: 12,
      chin: 44,
      speed: 0.6,
      mobile: { left: 250, top: 230, rotate: -4, width: 120, photoHeight: 110, chin: 26 },
    },
  ],
  sticker: {
    src: 'images/marquee-obelisco.png',
    width: 400,
    height: 400,
    displayWidth: 120,
    displayHeight: 220,
    left: 1270,
    top: 600,
    rotate: 10,
  },
};
