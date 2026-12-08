import { DURATION, EASE, STAGGER } from '../../data/motion';
import type { MotionKit } from '../../services/motion';

/**
 * Movimiento de Sobre mí en móvil y tablet (spec 010). Por debajo de 1024px no se fija ninguna
 * sección: solo apariciones de una vez y animaciones atadas al scroll sin pin.
 */
export const MOBILE = '(max-width: 1023px)';

/**
 * El título sube por líneas desde dentro de una máscara al aparecer en pantalla, una vez, como el
 * capítulo 01. Devuelve la limpieza (deshace el partido en líneas) para el matchMedia.
 */
export function riseLines({ gsap, SplitText }: MotionKit, targets: HTMLElement[]): () => void {
  const split = SplitText.create(targets, { type: 'lines', mask: 'lines' });
  // Con un interlineado tan apretado (88 %), la máscara cortaría colas y acentos: se le da aire
  // por dentro y se compensa por fuera, para que no cambie la maqueta.
  gsap.set(split.masks, { paddingTop: '0.1em', paddingBottom: '0.15em', marginTop: '-0.1em', marginBottom: '-0.15em' });
  gsap.from(split.lines, {
    // 120 % y no 100 %: a 100 % asomaría el borde de las letras.
    yPercent: 120,
    duration: DURATION.slow,
    ease: EASE.reveal,
    stagger: STAGGER.base,
    scrollTrigger: { trigger: targets[0], start: 'top 85%', once: true },
  });
  return () => split.revert();
}
