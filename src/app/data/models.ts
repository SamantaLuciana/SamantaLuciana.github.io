export type ProjectTheme = 'teal' | 'dark' | 'orange';

export interface ImageAsset {
  src: string;
  alt: string;
  /** Tamaño con el que se muestra, en px. Define la proporción y evita saltos de layout. */
  width: number;
  height: number;
}

export interface Illustration {
  src: string;
  /** Tamaño intrínseco del archivo, para evitar saltos de layout. */
  width: number;
  height: number;
  /** Ancho con el que se muestra, en px sobre el diseño de 1440px. */
  displayWidth: number;
  /**
   * Posición respecto a la esquina superior derecha del elemento al que acompaña, en px.
   * Valores negativos sacan el sticker por arriba o por la derecha.
   */
  top: number;
  right: number;
}

export interface TextBlock {
  title: string;
  text: string;
}

/** Bloque libre de la sección de capturas, en el orden en que se muestra. */
export type CaseBlock =
  | {
      kind: 'text';
      title: string;
      /** El primer párrafo es más estrecho; los demás ocupan todo el ancho. */
      paragraphs: string[];
      align: 'start' | 'end';
    }
  | {
      kind: 'video';
      /** Sin `src`, el bloque muestra el botón apagado con "Próximamente". */
      src?: string;
      poster?: string;
      /** Descripción del vídeo para lectores de pantalla. */
      label: string;
    };

export interface RecipeStep {
  title: string;
  text: string;
}

export type MetricTheme = 'teal' | 'pink' | 'orange';

export interface Metric {
  value: string;
  label: string;
  theme: MetricTheme;
}

/** Contenido de la página de detalle de un proyecto. */
export interface CaseStudy {
  /** Frase destacada junto al título. */
  tagline: string;
  /** Ficha de datos: rol, año, equipo, stack. */
  facts: { label: string; value: string }[];
  hero: {
    image: ImageAsset;
    sticker: Illustration;
  };
  summary: {
    statement: string;
    challenge: TextBlock;
    solution: TextBlock;
  };
  captures: {
    /** Cada elemento es una línea del título. */
    titleLines: string[];
    intro: string;
    /** Capturas de pantalla, en filas de dos. */
    images: ImageAsset[];
    blocks: CaseBlock[];
  };
  recipe: {
    eyebrow: string;
    title: string;
    intro: string;
    sticker: Illustration;
    steps: RecipeStep[];
    /** Tarjeta destacada junto al código. */
    highlight: { label: string; text: string };
    /** Código de ejemplo; se respetan los saltos de línea y la sangría. */
    code: string;
  };
  results: {
    eyebrow: string;
    title: string;
    intro: string;
    metrics: Metric[];
    /** Sin cita, la sección termina en las métricas. */
    quote?: { text: string; author: string };
  };
}

export interface Project {
  slug: string;
  name: string;
  theme: ProjectTheme;
  tags: string[];
  description: string;
  mockup: { src: string; alt: string };
  /** Móvil: captura recta, a tamaño real y recortada (artboard «Home — Móvil»). Comparte `mockup.alt`. */
  mobileMockup: { src: string; width: number; height: number };
  sticker: Illustration;
  /** Móvil: sticker sin giro incluido en la imagen; se gira con CSS. */
  mobileSticker: { src: string; width: number; height: number; rotate: number };
  /** Sin case study, el botón de la Home muestra "Próximamente". */
  caseStudy?: CaseStudy;
}
