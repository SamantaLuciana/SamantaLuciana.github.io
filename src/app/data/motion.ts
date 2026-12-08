/**
 * Tokens de movimiento de "La coreografía" (ver docs/coreografia-sobre-mi.md).
 * Son el equivalente a los tokens de diseño, pero para animaciones.
 */
export const EASE = {
  out: 'power3.out',
  reveal: 'power4.out',
  spring: 'back.out(1.4)',
  /** Sin curva: el movimiento sigue al scroll tal cual. */
  scrub: 'none',
} as const;

/** Duraciones en segundos: rápida, base y lenta. */
export const DURATION = {
  fast: 0.3,
  base: 0.6,
  slow: 1.1,
} as const;

export const STAGGER = {
  base: 0.08,
  chars: 0.03,
} as const;

/** Retraso con el que el scroll alcanza a la animación; los pins usan 0,8. */
export const SCRUB = {
  base: 1,
  pin: 0.8,
} as const;
