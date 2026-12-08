import { DOCUMENT } from '@angular/common';
import { inject, Injectable, NgZone } from '@angular/core';
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ScrollTriggerPlugin } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextPlugin } from 'gsap/SplitText';
import type Lenis from 'lenis';

/** Lo que necesita una sección para animarse. */
export interface MotionKit {
  gsap: typeof Gsap;
  ScrollTrigger: typeof ScrollTriggerPlugin;
  /** Parte un texto en líneas, palabras o letras para animarlas una a una. */
  SplitText: typeof SplitTextPlugin;
}

/**
 * Punto único de movimiento de la web: carga GSAP y Lenis (scroll suave) la primera vez que
 * hacen falta, los conecta entre sí y se los entrega a las secciones que se animan.
 *
 * - GSAP y Lenis se cargan con `import()`, en un archivo aparte: no retrasan el primer pintado.
 * - Todo corre fuera de la zona de Angular: el movimiento no dispara detección de cambios.
 * - Con `prefers-reduced-motion: reduce` no se inicia Lenis y las secciones no se animan.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly zone = inject(NgZone);
  private readonly document = inject(DOCUMENT);

  /** Quien tiene el movimiento reducido en su sistema no recibe animaciones ni scroll suave. */
  readonly reducedMotion =
    this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;

  private kit?: Promise<MotionKit>;
  private lenis: Lenis | null = null;

  /** Carga GSAP (y Lenis, si procede) una sola vez y devuelve las herramientas de animación. */
  load(): Promise<MotionKit> {
    this.kit ??= this.zone.runOutsideAngular(() => this.setup());
    return this.kit;
  }

  /**
   * Lleva a Lenis arriba del todo, al instante. Lenis guarda su propia posición de scroll: si el
   * router cambia de página y sube arriba por su cuenta, Lenis puede quedarse con la posición de
   * la página anterior y estropear el siguiente scroll. Esto los deja de acuerdo.
   */
  resync(): void {
    this.lenis?.scrollTo(0, { immediate: true, force: true });
  }

  /**
   * Lleva la página a una posición concreta en `duration` segundos, con aceleración suave
   * (power2.inOut). Con Lenis usa su scroll; si no, el scroll nativo.
   */
  scrollToY(y: number, duration: number): void {
    if (this.lenis) {
      const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      this.lenis.scrollTo(y, { duration, easing: easeInOut });
    } else {
      this.document.defaultView?.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  /**
   * Bloquea o libera el scroll de la página (p. ej. con el menú móvil abierto). Para Lenis y,
   * por si no está activo, también el scroll nativo del documento.
   */
  lockScroll(locked: boolean): void {
    if (locked) this.lenis?.stop();
    else this.lenis?.start();
    this.document.documentElement.style.overflow = locked ? 'hidden' : '';
  }

  /** Va a un elemento o a una posición con el scroll suave de Lenis. Devuelve false si Lenis no está activo. */
  scrollTo(target: HTMLElement | number): boolean {
    if (!this.lenis) return false;
    this.lenis.scrollTo(target);
    return true;
  }

  private async setup(): Promise<MotionKit> {
    const [{ gsap }, { ScrollTrigger }, { SplitText }, { DrawSVGPlugin }, { MotionPathPlugin }] =
      await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/SplitText'),
        import('gsap/DrawSVGPlugin'),
        import('gsap/MotionPathPlugin'),
      ]);
    // DrawSVG dibuja un trazo (drawSVG: '0% 100%'); MotionPath mueve un elemento sobre un path.
    gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);
    // En el móvil, la barra de direcciones aparece y desaparece al bajar y cambia el alto de la
    // pantalla; si ScrollTrigger recalculara cada vez, las animaciones saltarían (spec 010).
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (!this.reducedMotion) {
      const { default: LenisClass } = await import('lenis');
      const lenis = new LenisClass({ duration: 1.1 });
      // Un solo reloj para todo: Lenis avisa a ScrollTrigger y GSAP mueve a Lenis en cada fotograma.
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      this.lenis = lenis;
    }

    // Las letras se miden con la fuente final: si se partieran antes, las líneas saldrían mal.
    await this.document.fonts.ready;
    return { gsap, ScrollTrigger, SplitText };
  }
}
