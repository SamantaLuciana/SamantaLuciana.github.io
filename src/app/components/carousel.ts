import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Bubble } from './bubble';

/**
 * Marca cada diapositiva dentro de `<app-carousel>`. Le da el rol accesible,
 * su etiqueta ("1 de 3") y el ajuste al deslizar.
 */
@Directive({
  selector: '[appCarouselSlide]',
  host: {
    role: 'group',
    'aria-roledescription': 'diapositiva',
    '[attr.aria-label]': 'label()',
    // El ancho lo decide quien usa el carrusel con --carousel-slide-width.
    style: 'flex: 0 0 var(--carousel-slide-width, 85%); scroll-snap-align: start;',
  },
})
export class CarouselSlide {
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly carousel = inject(Carousel);

  protected readonly label = computed(() => {
    const slides = this.carousel.slides();
    return `${slides.indexOf(this) + 1} de ${slides.length}`;
  });
}

/**
 * Carrusel horizontal basado en `scroll-snap` de CSS: el navegador hace el
 * desplazamiento (táctil, rueda, teclado) y el componente solo añade los
 * botones, el contador, el movimiento automático opcional y la accesibilidad.
 *
 * Uso:
 *   <app-carousel label="Capturas de pantalla" autoplay>
 *     @for (item of items; track item.id) {
 *       <figure appCarouselSlide>…</figure>
 *     }
 *   </app-carousel>
 */
@Component({
  selector: 'app-carousel',
  imports: [Bubble],
  host: { '(window:resize)': 'measure()' },
  template: `
    <div
      class="carousel"
      role="region"
      aria-roledescription="carrusel"
      [attr.aria-label]="label()"
      (pointerenter)="hovered.set(true)"
      (pointerleave)="hovered.set(false)"
      (focusin)="focused.set(true)"
      (focusout)="onFocusOut($event)"
    >
      <div
        #track
        class="track"
        tabindex="0"
        (scroll)="onScroll()"
        (pointerdown)="stopAutoplay()"
        (keydown.arrowRight)="step(1, $event)"
        (keydown.arrowLeft)="step(-1, $event)"
      >
        <ng-content />
      </div>

      @if (total() > 1) {
        <div class="controls">
          <p class="counter" [attr.aria-live]="running() ? 'off' : 'polite'">
            {{ current() + 1 }} / {{ total() }}
          </p>
          <div class="buttons">
            @if (canAutoplay()) {
              <button
                type="button"
                appBubble
                [attr.aria-label]="userPaused() ? 'Reanudar movimiento automático' : 'Pausar movimiento automático'"
                (click)="userPaused.set(!userPaused())"
              >
                <span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>
                @if (userPaused()) {
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M6 4l10 6-10 6z" fill="currentColor" />
                  </svg>
                } @else {
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" fill="currentColor" />
                  </svg>
                }
              </button>
            }
            <button type="button" appBubble aria-label="Anterior" [disabled]="atStart()" (click)="step(-1)">
              <span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>
              <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true">
                <path
                  d="M16 10H4M9 5l-5 5 5 5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button type="button" appBubble aria-label="Siguiente" [disabled]="atEnd()" (click)="step(1)">
              <span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>
              <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true">
                <path
                  d="M4 10h12M11 5l5 5-5 5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <!-- Móvil (Paper, «Case study · Móvil»): solo puntos, que también llevan a su diapositiva. -->
        <div class="dots">
          @for (slide of slides(); track $index) {
            <button
              type="button"
              [class.on]="$index === current()"
              [attr.aria-label]="'Ir a la diapositiva ' + ($index + 1)"
              [attr.aria-current]="$index === current() ? 'true' : null"
              (click)="goTo($index)"
            ></button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .track {
      position: relative;
      display: flex;
      gap: var(--carousel-gap, var(--spacing-6));
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      scrollbar-width: none;
    }
    .track::-webkit-scrollbar {
      display: none;
    }
    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: var(--spacing-6);
    }
    .counter {
      margin: 0;
      font-size: var(--text-label);
      font-variant-numeric: tabular-nums;
      letter-spacing: var(--tracking-caps);
      line-height: var(--leading-snug);
    }
    .buttons {
      display: flex;
      gap: var(--spacing-2);
    }
    button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border: 0;
      border-radius: var(--radius-full);
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
      cursor: pointer;
      transition: opacity 150ms ease;
    }
    /* Burbuja común (styles.css; spec 014, D20): botón oscuro → burbuja rosa y flecha oscura.
       Antes el hover solo bajaba la opacidad. */
    .buttons button {
      --bubble: var(--color-brand-primary);
      position: relative;
      isolation: isolate;
    }
    @media (hover: hover) {
      .buttons button:hover:not(:disabled) {
        color: var(--color-text-primary);
      }
    }
    .buttons button:focus-visible {
      color: var(--color-text-primary);
    }
    .buttons button:disabled .bubble {
      display: none;
    }
    button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .dots {
      display: none;
    }

    @media (max-width: 767px) {
      .controls {
        display: none;
      }
      /* Puntos de 6px (el activo, de 20) con área táctil de 44px de alto. Los márgenes negativos
         compensan esa área para que el punto quede a 24px del carrusel, como en Paper. */
      .dots {
        display: flex;
        gap: 6px;
        margin: 5px 0 -19px;
      }
      .dots button {
        position: relative;
        width: 6px;
        height: 44px;
        padding: 0;
        border-radius: 0;
        background: none;
        transition: width 0.3s ease;
      }
      .dots button::before {
        content: '';
        position: absolute;
        inset: 19px 0;
        border-radius: var(--radius-full);
        background: var(--color-neutral-300);
      }
      .dots button.on {
        width: 20px;
      }
      .dots button.on::before {
        background: var(--color-bg-inverse);
      }
    }

    /* Sin animación para quien la tiene desactivada en su sistema. */
    @media (prefers-reduced-motion: reduce) {
      .track {
        scroll-behavior: auto;
      }
    }
  `,
})
export class Carousel {
  /** Nombre del carrusel para lectores de pantalla ("Capturas de pantalla"). */
  readonly label = input.required<string>();
  /** Pasa de diapositiva solo cada `interval` ms, con pausa y reglas de accesibilidad. */
  readonly autoplay = input(false, { transform: booleanAttribute });
  /** Milisegundos entre una diapositiva y la siguiente. */
  readonly interval = input(3000);
  /** Bucle infinito: tras la última vuelve a entrar la primera, sin rebobinar. */
  readonly loop = input(false, { transform: booleanAttribute });
  /** Detiene el movimiento automático mientras sea true (p. ej., con el visor de imágenes abierto). */
  readonly paused = input(false, { transform: booleanAttribute });

  readonly slides = contentChildren(CarouselSlide);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private frame = 0;

  /** Copias de las primeras diapositivas, puestas al final para el bucle infinito. */
  private clones: HTMLElement[] = [];
  /** Posición donde empieza la copia de la primera: lo que mide una vuelta completa. */
  private loopWidth = 0;
  /** Evita que el salto de vuelta se dispare mientras se retrocede desde la primera. */
  private suppressWrap = false;

  private readonly window = inject(DOCUMENT).defaultView;

  /** Quien tiene el movimiento reducido en su sistema no recibe movimiento automático. */
  private readonly reducedMotion =
    this.window?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;

  /** Móvil: sin movimiento automático ni bucle; se desliza con el dedo y se navega con los puntos. */
  private readonly mobileQuery = this.window?.matchMedia('(max-width: 767px)');
  private readonly mobile = signal(this.mobileQuery?.matches ?? false);

  protected readonly total = computed(() => this.slides().length);
  protected readonly current = signal(0);
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);

  // Motivos por los que el movimiento automático se detiene.
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  protected readonly visible = signal(false);
  /** El usuario lo pausó con el botón o tocó el carrusel: no se reanuda solo. */
  protected readonly userPaused = signal(false);

  protected readonly canAutoplay = computed(
    () => this.autoplay() && !this.reducedMotion && !this.mobile(),
  );
  protected readonly running = computed(
    () =>
      this.canAutoplay() &&
      this.total() > 1 &&
      this.visible() &&
      !this.paused() &&
      !this.userPaused() &&
      !this.hovered() &&
      !this.focused(),
  );

  constructor() {
    const onMobileChange = (event: MediaQueryListEvent) => this.mobile.set(event.matches);
    this.mobileQuery?.addEventListener('change', onMobileChange);
    this.destroyRef.onDestroy(() => this.mobileQuery?.removeEventListener('change', onMobileChange));

    afterNextRender(() => {
      // En móvil no hay bucle: las copias aparecerían como diapositivas de más al deslizar.
      if (this.loop() && !this.mobile()) this.createClones();
      this.measure();
      // Solo se mueve mientras se ve en pantalla.
      const observer = new IntersectionObserver(([entry]) => this.visible.set(entry.isIntersecting));
      observer.observe(this.host);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
    this.destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));

    effect((onCleanup) => {
      if (!this.running()) return;
      const timer = setInterval(() => this.advance(), this.interval());
      onCleanup(() => clearInterval(timer));
    });
  }

  /** El evento scroll se dispara muy a menudo: se agrupa en un cálculo por fotograma. */
  protected onScroll(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.measure();
    });
  }

  /** Acción del usuario (botones o teclado): mueve y detiene el movimiento automático. */
  protected step(direction: 1 | -1, event?: Event): void {
    event?.preventDefault();
    this.stopAutoplay();
    this.go(direction);
  }

  /** Punto de la paginación: lleva a su diapositiva. */
  protected goTo(index: number): void {
    this.stopAutoplay();
    this.track().nativeElement.scrollTo({ left: this.slides()[index].element.offsetLeft, behavior: 'auto' });
  }

  /** Deja el carrusel en una diapositiva sin animación, sin tocar el movimiento automático (p. ej., al cerrar el visor). */
  show(index: number): void {
    const slide = this.slides()[index];
    if (slide) this.track().nativeElement.scrollTo({ left: slide.element.offsetLeft, behavior: 'instant' });
  }

  protected stopAutoplay(): void {
    if (this.canAutoplay()) this.userPaused.set(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    const region = event.currentTarget as HTMLElement;
    if (!region.contains(event.relatedTarget as Node | null)) this.focused.set(false);
  }

  /** Siguiente diapositiva del movimiento automático. Sin bucle, al final vuelve a la primera. */
  private advance(): void {
    if (this.atEnd() && !this.clones.length) {
      this.track().nativeElement.scrollTo({ left: 0, behavior: 'auto' });
    } else {
      this.go(1);
    }
  }

  /**
   * Pone copias de las primeras diapositivas al final de la fila. Son decorativas:
   * se ocultan a los lectores de pantalla y no reciben foco con el tabulador. No son `inert`
   * para que un clic sobre ellas funcione igual que sobre el original (quien use el carrusel
   * puede escucharlo por delegación de eventos, p. ej. para abrir el visor de imágenes).
   */
  private createClones(): void {
    const track = this.track().nativeElement;
    // Con tres copias se llena la pantalla cuando la copia de la primera queda a la izquierda.
    for (const slide of this.slides().slice(0, 3)) {
      const clone = slide.element.cloneNode(true) as HTMLElement;
      for (const attribute of ['role', 'aria-roledescription', 'aria-label']) {
        clone.removeAttribute(attribute);
      }
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll<HTMLElement>('a, button, input, select, textarea, [tabindex]').forEach((element) =>
        element.setAttribute('tabindex', '-1'),
      );
      track.appendChild(clone);
      this.clones.push(clone);
    }
  }

  /** Movimiento con bucle: tras la última se avanza hasta la copia de la primera. */
  private goLoop(direction: 1 | -1): void {
    const track = this.track().nativeElement;
    const slides = this.slides();
    const last = slides.length - 1;
    const index = this.current();

    if (direction === 1) {
      const target = index === last ? this.loopWidth : slides[index + 1].element.offsetLeft;
      track.scrollTo({ left: target, behavior: 'auto' });
    } else if (track.scrollLeft <= 1) {
      // Desde la primera: se salta, sin animación, a la copia, y de ahí se retrocede hasta la última.
      this.suppressWrap = true;
      track.scrollTo({ left: this.loopWidth, behavior: 'instant' });
      requestAnimationFrame(() =>
        track.scrollTo({ left: slides[last].element.offsetLeft, behavior: 'auto' }),
      );
    } else {
      track.scrollTo({ left: slides[Math.max(index - 1, 0)].element.offsetLeft, behavior: 'auto' });
    }
  }

  /** Mueve el carrusel una diapositiva hacia delante (1) o hacia atrás (-1). */
  private go(direction: 1 | -1): void {
    if (this.clones.length) {
      this.goLoop(direction);
      return;
    }
    const slides = this.slides();
    const target = slides[Math.min(Math.max(this.current() + direction, 0), slides.length - 1)];
    // 'auto' respeta el scroll-behavior del CSS (suave, o instantáneo con movimiento reducido).
    this.track().nativeElement.scrollTo({ left: target.element.offsetLeft, behavior: 'auto' });
  }

  /** Igual que `measure`, pero para el bucle infinito: nunca hay principio ni final. */
  private measureLoop(track: HTMLElement, slides: readonly CarouselSlide[]): void {
    this.loopWidth = this.clones[0].offsetLeft;

    if (this.suppressWrap) {
      if (track.scrollLeft < this.loopWidth - 2) this.suppressWrap = false;
    } else if (track.scrollLeft >= this.loopWidth - 1) {
      // Se llegó a la copia de la primera: se salta, sin animación, a la original (se ve igual).
      track.scrollTo({ left: track.scrollLeft - this.loopWidth, behavior: 'instant' });
    }

    this.atStart.set(false);
    this.atEnd.set(false);

    // La posición de la copia de la primera cuenta como la primera.
    const positions = [...slides.map((slide) => slide.element.offsetLeft), this.loopWidth];
    const left = track.scrollLeft;
    const nearest = positions.reduce(
      (best, position, index) => (Math.abs(position - left) < Math.abs(positions[best] - left) ? index : best),
      0,
    );
    this.current.set(nearest % slides.length);
  }

  /** Calcula qué diapositiva está a la vista y si se puede avanzar o retroceder. */
  protected measure(): void {
    const track = this.track().nativeElement;
    const slides = this.slides();
    if (!slides.length) return;
    if (this.clones.length) {
      this.measureLoop(track, slides);
      return;
    }

    const maxScroll = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft >= maxScroll - 1;
    this.atStart.set(atStart);
    this.atEnd.set(atEnd);

    // La última diapositiva puede no llegar nunca al borde izquierdo: al final del recorrido cuenta como activa.
    if (atEnd) {
      this.current.set(slides.length - 1);
      return;
    }
    const nearest = slides.reduce(
      (best, slide, index) =>
        Math.abs(slide.element.offsetLeft - track.scrollLeft) <
        Math.abs(slides[best].element.offsetLeft - track.scrollLeft)
          ? index
          : best,
      0,
    );
    this.current.set(nearest);
  }
}
