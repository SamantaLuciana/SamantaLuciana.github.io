import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import type { gsap } from 'gsap';
import { MOVE } from '../../data/about-story';
import { EASE, SCRUB } from '../../data/motion';
import { withThousands } from '../../data/work-hours';
import { MotionService } from '../../services/motion';

/** T1 · 2017. El año enorme, la ruta del vuelo Buenos Aires → Madrid y sus cifras. */
@Component({
  selector: 'app-about-move',
  template: `
    <section id="capitulo-2">
      <div class="stage">
        <div class="meta">
          <p class="label tag">{{ content.label }}</p>
          <p class="label">{{ content.tag }}</p>
        </div>

        <p class="year">{{ content.year }}</p>

        <div class="route">
          <!-- Geometría según el ancho (geo): la de escritorio y, en móvil, la curva más alta de Paper. -->
          <svg class="path" [attr.viewBox]="geo().viewBox" aria-hidden="true">
            <!-- La ruta es punteada y DrawSVG usa el dasharray: se dibuja la máscara, no la línea. -->
            <mask id="route-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <path class="reveal" [attr.d]="geo().route" fill="none" stroke="#fff" stroke-width="12" />
            </mask>
            <path
              class="line"
              [attr.d]="geo().route"
              fill="none"
              stroke="var(--color-brand-primary)"
              [attr.stroke-width]="geo().stroke"
              stroke-linecap="round"
              [attr.stroke-dasharray]="geo().dash"
              mask="url(#route-reveal)"
            />
            <circle class="dot" [attr.cx]="geo().from[0]" [attr.cy]="geo().from[1]" [attr.r]="geo().dot" fill="var(--color-brand-primary)" />
            <circle class="dot" [attr.cx]="geo().to[0]" [attr.cy]="geo().to[1]" [attr.r]="geo().dot" fill="var(--color-brand-secondary)" />
            <!-- El avión va dentro del mismo SVG que la ruta: escalan juntos y quieto (sin animación)
                 queda siempre sobre la línea. Reposo: punto t = 0,7 de la curva, girado con ella. -->
            <g class="plane" [attr.transform]="geo().planeRest">
              <!-- Icono de 24 × 24 escalado (44px en escritorio, 30 en móvil) y centrado en (0, 0)
                   para que gire sobre su centro. -->
              <g [attr.transform]="'scale(' + geo().planeScale + ') translate(-12 -12)'">
                <path
                  d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
                  fill="var(--color-text-inverse)"
                />
              </g>
            </g>
          </svg>
          <p class="place from">
            <span class="code">{{ content.from.code }}</span>
            <span class="name">{{ content.from.name }}</span>
          </p>
          <p class="place to">
            <span class="name">{{ content.to.name }}</span>
            <span class="code">{{ content.to.code }}</span>
          </p>
        </div>

        <div class="foot">
          <p class="intro">{{ content.intro }}</p>
          <dl class="stats">
            @for (stat of content.stats; track stat.label) {
              <div>
                <dd [attr.aria-label]="stat.value"><span class="value" aria-hidden="true">{{ stat.value }}</span></dd>
                <dt>{{ stat.label }}</dt>
              </div>
            }
          </dl>
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: var(--radius-xl);
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    .stage {
      position: relative;
      max-width: var(--breakpoint-xl);
      height: 1000px;
      margin-inline: auto;
    }
    .meta {
      position: absolute;
      top: 96px;
      left: var(--spacing-gutter);
      display: flex;
      gap: var(--spacing-6);
    }
    .tag {
      color: var(--color-text-accent-inverse);
    }
    .meta .label:last-child {
      color: var(--color-text-inverse-tertiary);
    }
    .year {
      position: absolute;
      top: 150px;
      right: 40px;
      left: 40px;
      margin: 0;
      font-size: clamp(160px, 30.56vw, 440px);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
      text-align: center;
    }
    .route {
      position: absolute;
      top: 560px;
      right: var(--spacing-gutter);
      left: var(--spacing-gutter);
      height: 260px;
    }
    .path {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: auto;
    }
    /* El avión gira y puede asomar un poco por encima de la curva. */
    .path {
      overflow: visible;
    }
    .place {
      position: absolute;
      top: 222px;
      display: flex;
      align-items: baseline;
      gap: var(--spacing-3);
      margin: 0;
    }
    .from {
      left: 0;
    }
    .to {
      right: 0;
    }
    .code {
      font-size: var(--text-lead);
      font-weight: var(--font-weight-bold);
      line-height: 32px;
    }
    .name {
      color: var(--color-text-inverse-tertiary);
      font-size: var(--text-label);
      line-height: 18px;
    }
    .foot {
      position: absolute;
      right: var(--spacing-gutter);
      bottom: 72px;
      left: var(--spacing-gutter);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .intro {
      flex-shrink: 0;
      width: 640px;
      margin: 0;
      font-size: var(--text-lead);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-body);
      line-height: var(--leading-snug);
    }
    .stats {
      display: flex;
      gap: var(--spacing-10);
      margin: 0;
    }
    .stats div {
      display: flex;
      flex-direction: column-reverse;
      gap: 4px;
    }
    dd {
      margin: 0;
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: 48px;
      white-space: nowrap;
    }
    dt {
      color: var(--color-text-inverse-tertiary);
      font-size: var(--text-label);
      line-height: 18px;
      white-space: nowrap;
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · T1): todo apilado; la ruta usa su propia curva (geo). */
    @media (max-width: 1023px) {
      .stage {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-8);
        max-width: 640px;
        height: auto;
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .meta,
      .year,
      .route,
      .foot {
        position: static;
      }
      .meta {
        gap: var(--spacing-4);
      }
      .year {
        font-size: var(--text-display-sm);
        text-align: left;
      }
      /* relative para colocar BUE y MAD; sin el top/left/right de escritorio, que si no lo correrían. */
      .route {
        position: relative;
        inset: auto;
        align-self: center;
        width: 100%;
        max-width: 342px;
        height: 150px;
      }
      /* Como en Paper móvil: la cifra arriba y la etiqueta debajo. */
      .stats div {
        flex-direction: column;
      }
      .place {
        top: 122px;
      }
      .code {
        font-size: var(--text-body-lg);
        line-height: 24px;
      }
      /* En el diseño móvil solo van los códigos (BUE, MAD). */
      .place .name {
        display: none;
      }
      .foot {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-8);
      }
      .intro {
        width: auto;
        flex-shrink: 1;
        font-size: var(--text-body-lg);
      }
    }
  `,
})
export class AboutMove {
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly content = MOVE;

  /** Móvil (≤ 1023px): la ruta usa la geometría del diseño móvil. */
  private readonly mobile = signal(false);
  /** Curva del vuelo y lo que va sobre ella; la dibujan la línea, la máscara y el avión. */
  protected readonly geo = computed(() => (this.mobile() ? ROUTE_MOBILE : ROUTE_DESKTOP));

  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    const query = inject(DOCUMENT).defaultView?.matchMedia('(max-width: 1023px)');
    if (query) {
      this.mobile.set(query.matches);
      const onChange = (event: MediaQueryListEvent) => this.mobile.set(event.matches);
      query.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
    }
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  /**
   * Coreografía de 2017 (bloque T1): pin de +150% con una sola timeline atada al scroll.
   * El "2017" no se anima (decisión de Sami): el protagonista es el vuelo.
   * - 0–75%: la ruta se dibuja (DrawSVG sobre la máscara) y el avión la sigue (MotionPath),
   *   girando con la curva. BUE aparece al despegar y MAD al aterrizar, con rebote.
   *   Los contadores suben a la vez que el avión avanza (0 → 10.085 km, 0 → 12 h), con su
   *   misma curva: a mitad de ruta marcan la mitad (pedido de Sami, 09/12/2026).
   * - 75–100%: la bajada entra por líneas.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const { gsap, ScrollTrigger, SplitText } = await this.motion.load();
    if (this.destroyed) return;

    const root = this.host;
    const section = root.querySelector<HTMLElement>('section');
    const line = root.querySelector<SVGPathElement>('.path .line');
    const reveal = root.querySelector<SVGPathElement>('.path .reveal');
    const plane = root.querySelector<SVGElement>('.plane');
    const [from, to] = root.querySelectorAll<SVGCircleElement>('.dot');
    const intro = root.querySelector<HTMLElement>('.intro');
    const values = [...root.querySelectorAll<HTMLElement>('.stats .value')];
    if (!section || !line || !reveal || !plane || !from || !to || !intro) return;

    this.context = gsap.context(() => {
      gsap.matchMedia().add('(min-width: 1024px)', () => {
        root.classList.add('animated');
        // La posición de reposo la sustituye MotionPath: se quita para que no se sume a la suya.
        plane.removeAttribute('transform');
        const lines = SplitText.create(intro, { type: 'lines', mask: 'lines' });

        // Duraciones relativas: el vuelo ocupa 5 unidades y las cifras y la bajada, ~1,6 más.
        const tl = gsap.timeline({
          defaults: { ease: EASE.scrub },
          scrollTrigger: { trigger: section, start: 'center center', end: '+=150%', pin: true, scrub: SCRUB.pin },
        });
        tl.from(from, { scale: 0, transformOrigin: '50% 50%', ease: EASE.spring, duration: 0.6 }, 0)
          .fromTo(reveal, { drawSVG: '0%' }, { drawSVG: '100%', duration: 5 }, 0)
          .from(plane, { autoAlpha: 0, duration: 0.3 }, 0)
          .to(
            plane,
            {
              motionPath: { path: line, align: line, alignOrigin: [0.5, 0.5], autoRotate: 90 },
              duration: 5,
              immediateRender: true,
            },
            0,
          )
          .from(to, { scale: 0, transformOrigin: '50% 50%', ease: EASE.spring, duration: 0.6 }, 4.6)
          .from(lines.lines, { yPercent: 100, stagger: 0.3, duration: 1, ease: EASE.out }, 5);

        // Mismo tramo (0–5) y misma curva que el avión: las cifras van con él.
        this.countWithFlight(gsap, tl, values, 5);

        // Los triggers de las secciones de abajo se calcularon sin este pin: se recalculan.
        ScrollTrigger.refresh();

        return () => {
          root.classList.remove('animated');
          plane.setAttribute('transform', this.geo().planeRest);
          lines.revert();
          values.forEach((value, i) => (value.textContent = this.content.stats[i].value));
        };
      });

      // Tablet y móvil, sin pin (nota «Adaptación móvil»): la ruta se dibuja y el avión la
      // recorre con un scrub normal mientras la ruta cruza la pantalla; las cifras van con él.
      gsap.matchMedia().add('(max-width: 1023px)', () => {
        const route = root.querySelector<HTMLElement>('.route');
        plane.removeAttribute('transform');
        const mobileFlight = gsap.timeline({
          defaults: { ease: EASE.scrub },
          // invalidateOnRefresh: si cambia la geometría (al girar el móvil), se recalcula el recorrido.
          scrollTrigger: { trigger: route, start: 'top 85%', end: 'bottom 40%', scrub: true, invalidateOnRefresh: true },
        });
        mobileFlight
          .fromTo(reveal, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 }, 0)
          .to(plane, { motionPath: { path: line, align: line, alignOrigin: [0.5, 0.5], autoRotate: 90 }, duration: 1, immediateRender: true }, 0);
        // También aquí las cifras van con el avión (la timeline dura 1).
        this.countWithFlight(gsap, mobileFlight, values, 1);

        return () => {
          plane.setAttribute('transform', this.geo().planeRest);
          values.forEach((value, i) => (value.textContent = this.content.stats[i].value));
        };
      });
    }, root);
  }

  /**
   * Las cifras suben de 0 a su valor en el tramo [0, duration] de la timeline `flight`, el mismo
   * que recorre el avión y con su misma curva: así los kilómetros y las horas avanzan con él.
   * "10.085" → 10085 sin sufijo; "12 h" → 12 y " h".
   */
  private countWithFlight(
    gsap: typeof import('gsap').gsap,
    flight: gsap.core.Timeline,
    values: HTMLElement[],
    duration: number,
  ): void {
    values.forEach((value, i) => {
      const text = this.content.stats[i].value;
      const end = Number(text.replace(/\D/g, ''));
      const suffix = text.replace(/[\d.]/g, '');
      const stat = { value: 0 };
      value.textContent = '0' + suffix;
      flight.to(
        stat,
        {
          value: end,
          duration,
          ease: EASE.scrub,
          onUpdate: () => (value.textContent = withThousands(Math.round(stat.value)) + suffix),
        },
        0,
      );
    });
  }
}

interface RouteGeometry {
  viewBox: string;
  route: string;
  from: [number, number];
  to: [number, number];
  dot: number;
  stroke: number;
  dash: string;
  /** Escala del icono de 24px. */
  planeScale: number;
  /** Avión quieto: punto t = 0,7 de la curva, girado con su pendiente + 90° (el icono apunta arriba). */
  planeRest: string;
}

/** Escritorio (diseño de 1440px): (938, 54) y 11,5° + 90°. */
const ROUTE_DESKTOP: RouteGeometry = {
  viewBox: '0 0 1328 220',
  route: 'M24 196 C 380 -30, 948 -30, 1304 196',
  from: [24, 196],
  to: [1304, 196],
  dot: 10,
  stroke: 3,
  dash: '2 14',
  planeScale: 1.833,
  planeRest: 'translate(938 54) rotate(101.5)',
};

/** Móvil (Paper, «Sobre mí — Móvil» · T1): curva más alta en 342 × 120; (240, 35) y 21,5° + 90°. */
const ROUTE_MOBILE: RouteGeometry = {
  viewBox: '0 0 342 120',
  route: 'M10 104 C 100 -6, 242 -6, 332 104',
  from: [10, 104],
  to: [332, 104],
  dot: 7,
  stroke: 2.5,
  dash: '2 10',
  planeScale: 1.25,
  planeRest: 'translate(240 35) rotate(111.5)',
};
