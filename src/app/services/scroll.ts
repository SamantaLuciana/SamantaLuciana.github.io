import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Router, Scroll } from '@angular/router';
import { filter } from 'rxjs';
import { MotionService } from './motion';

/**
 * Único sitio desde el que la web baja a una sección. Hoy usa el scroll nativo del
 * navegador; al montar Lenis (scroll suave), solo hay que cambiar `toSection` por
 * `lenis.scrollTo(...)` y todos los enlaces internos lo heredan.
 */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);

  /** Sección a la que bajar cuando termine de cargarse la Home. */
  private pendingSection: string | null = null;

  constructor() {
    // Al cambiar de página, el router lleva la vista arriba cuando emite el evento Scroll. Nos
    // suscribimos antes que él, así que esperamos un fotograma: si bajáramos en el mismo
    // instante, su scroll hacia arriba cancelaría el nuestro.
    this.router.events.pipe(filter((event) => event instanceof Scroll)).subscribe((event) => {
      // Página nueva (no un "atrás" del navegador, que restaura su posición): Lenis vuelve arriba.
      if (!event.position) this.motion.resync();

      const section = this.pendingSection;
      if (!section) return;
      this.pendingSection = null;
      requestAnimationFrame(() => this.toSection(section));
    });
  }

  /**
   * Baja a la sección con ese id. Con Lenis activo usa su scroll suave; si no (movimiento
   * reducido, o aún sin cargar), el scroll nativo, suave o instantáneo según el CSS de html.
   */
  toSection(id: string): void {
    const section = this.document.getElementById(id);
    if (!section) return;
    // Una sección fijada por GSAP (pin) va envuelta en un "pin-spacer" que ocupa todo su
    // recorrido. Mientras está fijada, su posición no es la de la página: se va al envoltorio,
    // que sí empieza donde empieza la sección (si no, desde abajo se caía a mitad de las fotos).
    const spacer = section.parentElement;
    const element = spacer?.classList.contains('pin-spacer') ? spacer : section;
    if (!this.motion.scrollTo(element)) element.scrollIntoView();
  }

  /**
   * Sube al principio de la página. Sin Lenis, el scroll nativo sigue el CSS de html: suave, o
   * inmediato con movimiento reducido.
   */
  toTop(): void {
    if (!this.motion.scrollTo(0)) this.document.defaultView?.scrollTo(0, 0);
  }

  /** Baja a una sección de la Home, yendo antes a la Home si estamos en otra página. */
  toHomeSection(id: string): void {
    const onHome = this.router.url.split(/[?#]/)[0] === '/';
    if (onHome) {
      this.toSection(id);
    } else {
      this.pendingSection = id;
      void this.router.navigateByUrl('/');
    }
  }
}
