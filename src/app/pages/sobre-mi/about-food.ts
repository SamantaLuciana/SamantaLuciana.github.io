import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import type { gsap } from 'gsap';
import { Photo } from '../../components/photo';
import { Sticker } from '../../components/sticker';
import { FOOD } from '../../data/about-story';
import { DURATION, EASE, SCRUB, STAGGER } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { MOBILE, riseLines } from './mobile-motion';

/** G2 · Comida. Texto fijo a la izquierda y dos columnas de fotos que van a distinta velocidad. */
@Component({
  selector: 'app-about-food',
  imports: [Photo, Sticker],
  template: `
    <section id="comida">
      <div class="stage">
        <!-- Columna de texto fija (sticky) mientras pasa la sección: el scroll sigue siendo nativo. -->
        <div class="text">
          <p class="label">{{ content.eyebrow }}</p>
          <h2>{{ content.title }}</h2>
          <p class="intro">{{ content.intro }}</p>

          <div class="menu">
            <p class="label menu-title">{{ content.menu.heading }}</p>
            <ul role="list">
              @for (dish of content.menu.dishes; track dish.id) {
                <li
                  [class.hover]="hovered() === dish.id"
                  (mouseenter)="hovered.set(dish.id)"
                  (mouseleave)="hovered.set(null)"
                >
                  <!-- El desplazamiento del hover va en este interior: GSAP anima la fila (su aparición)
                       y anula la propiedad CSS translate del elemento que anima. -->
                  <span class="row">
                    <span class="dish">{{ dish.name }}</span>
                    <span class="note">{{ dish.note }}</span>
                  </span>
                </li>
              }
            </ul>
          </div>

          <!-- Dentro del bloque fijo: la empanada se queda con el texto mientras pasan las fotos. -->
          <app-sticker [sticker]="content.sticker" />
        </div>

        <!-- Cada columna lleva sus fotos dos veces (para el movimiento de escritorio); en móvil
             solo se ven las dos primeras de cada columna, como en el mosaico de Paper. -->
        <ul class="column column-a" role="list" [class.focus]="hovered()">
          @for (spot of content.columnA; track $index) {
            <li
              [class.lit]="spot.dish && spot.dish === hovered()"
              [class.copy]="$index >= content.columnA.length / 2"
            >
              <app-photo [label]="spot.label" [tone]="spot.tone" [height]="spot.height" [photo]="spot.photo" />
            </li>
          }
        </ul>
        <ul class="column column-b" role="list" [class.focus]="hovered()">
          @for (spot of content.columnB; track $index) {
            <li
              [class.lit]="spot.dish && spot.dish === hovered()"
              [class.copy]="$index >= content.columnB.length / 2"
            >
              <app-photo [label]="spot.label" [tone]="spot.tone" [height]="spot.height" [photo]="spot.photo" />
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: var(--radius-xl);
      background: var(--color-brand-tertiary);
    }
    /* El texto va en la maqueta normal y las columnas de fotos, posicionadas en sus sitios del
       diseño (640 y 1004px). Así la sección mantiene el alto del diseño aunque haya muchas fotos:
       las columnas son más largas que la sección y se recortan por arriba y por abajo. */
    .stage {
      position: relative;
      min-height: 1240px;
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: 120px var(--spacing-gutter);
    }
    /* Sin pin (movimiento reducido) el texto se queda fijo con sticky mientras pasa la sección. */
    .text {
      position: sticky;
      top: 120px;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
      width: calc(500px * var(--stage-scale));
    }
    /* Con la sección fijada por GSAP, el texto no necesita sticky (y chocaría con el pin). */
    :host(.is-pinned) .text {
      position: relative;
      top: auto;
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .intro {
      margin: 0;
      line-height: var(--leading-body);
    }
    .menu {
      display: flex;
      flex-direction: column;
      padding-top: var(--spacing-4);
      border-top: 2px solid var(--color-border-default);
    }
    .menu-title {
      padding: 12px 0 var(--spacing-4);
    }
    .menu ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .menu li {
      padding-block: 14px;
      border-bottom: 1px solid color-mix(in srgb, var(--color-bg-inverse) 20%, transparent);
    }
    .row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      transition: translate 0.3s ease;
    }
    .menu li:last-child {
      border-bottom: 0;
    }
    .dish {
      font-size: var(--text-lead);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: 32px;
    }
    .note {
      font-size: var(--text-body-sm);
      line-height: 20px;
    }
    .column {
      position: absolute;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-6);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .column li {
      transition: opacity 0.3s ease;
    }
    /* Las columnas empiezan por encima de la sección para que, con su recorrido (A baja 800px,
       B sube 1.000px), cubran la pantalla de arriba abajo de principio a fin. */
    .column-a {
      top: -200px;
      left: calc(640px * var(--stage-scale));
      width: calc(340px * var(--stage-scale));
    }
    .column-b {
      top: -1052px;
      left: calc(1004px * var(--stage-scale));
      width: calc(380px * var(--stage-scale));
    }
    /* Al pasar por un plato (solo con ratón): su foto se queda y las demás bajan a 0,4. */
    @media (hover: hover) and (min-width: 1024px) {
      .menu li.hover .row {
        translate: 12px 0;
      }
      .column.focus li:not(.lit) {
        opacity: 0.4;
      }
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · G2): texto, mosaico estático de 2 columnas y La carta.
       El bloque de texto se "disuelve" (display: contents) para poder poner La carta después de
       las fotos sin duplicar el HTML. */
    @media (max-width: 1023px) {
      .stage {
        display: grid;
        grid-template-columns: 1fr 1fr;
        column-gap: var(--spacing-3);
        max-width: 640px;
        min-height: 0;
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .text {
        display: contents;
      }
      .text > .label,
      h2,
      .intro,
      .menu {
        grid-column: 1 / -1;
      }
      h2 {
        margin-top: var(--spacing-3);
        font-size: var(--text-heading-md);
      }
      .intro {
        margin-top: var(--spacing-3);
        font-size: var(--text-body-sm);
      }
      .column {
        position: static;
        grid-row: 4;
        gap: var(--spacing-3);
        width: auto;
        margin-top: var(--spacing-8);
      }
      .column-a {
        grid-column: 1;
      }
      .column-b {
        grid-column: 2;
        padding-top: 40px;
      }
      /* El mosaico de Paper: dos fotos por columna con estos altos; el resto no se muestra. */
      .column li:nth-child(n + 3) {
        display: none;
      }
      .column-a li:nth-child(1) {
        --photo-height: 200px;
      }
      .column-a li:nth-child(2) {
        --photo-height: 140px;
      }
      .column-b li:nth-child(1) {
        --photo-height: 150px;
      }
      .column-b li:nth-child(2) {
        --photo-height: 190px;
      }
      .menu {
        grid-row: 5;
        margin-top: var(--spacing-8);
        padding-top: 0;
      }
      .menu-title {
        padding: 12px 0;
        font-size: var(--text-caption);
        line-height: 16px;
      }
      .menu li {
        padding-block: 12px;
      }
      .dish {
        font-size: var(--text-body-lg);
        line-height: 24px;
      }
      .note {
        font-size: var(--text-label);
        line-height: 18px;
      }
      /* La empanada, arriba a la derecha junto al título (respecto a la sección, no al texto). */
      .stage app-sticker {
        left: auto;
        right: 24px;
        top: 70px;
        width: 120px;
        height: 127px;
      }
    }
  `,
})
export class AboutFood {
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly content = FOOD;
  /** Plato bajo el cursor en "La carta", o null. */
  protected readonly hovered = signal<string | null>(null);

  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  /**
   * Coreografía de Comida (bloque G2):
   * - Cada foto se revela de abajo arriba (clip-path) y se "des-acerca" (scale 1,25 → 1) al llegar al 85%.
   * - Las filas de La carta aparecen escalonadas.
   * - La empanada (sticker) no se mueve: va en el bloque de texto fijo.
   * - En escritorio, la sección se fija y las columnas van en sentido opuesto: A baja, B sube.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const kit = await this.motion.load();
    const { gsap, ScrollTrigger } = kit;
    if (this.destroyed) return;

    const root = this.host;
    const section = root.querySelector('section');
    // Solo las fotos visibles: en móvil las copias están ocultas (display: none). Una oculta mide 0,
    // GSAP la cree "ya pasada", su trigger de una vez se dispara y se borra mientras ScrollTrigger
    // recorre la lista, y rompe el recálculo de todos los triggers de la página.
    const frames = [...root.querySelectorAll<HTMLElement>('app-photo .frame')].filter(
      (frame) => frame.offsetParent !== null,
    );
    const rows = root.querySelectorAll<HTMLElement>('.menu li');

    this.context = gsap.context(() => {
      // Móvil (spec 010): el título sube por líneas al aparecer.
      gsap.matchMedia().add(MOBILE, () => {
        const title = root.querySelector<HTMLElement>('h2');
        return title ? riseLines(kit, [title]) : undefined;
      });

      frames.forEach((frame) => {
        const reveal = gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 85%', once: true } });
        reveal.fromTo(
          frame,
          { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1, ease: EASE.reveal, clearProps: 'clipPath' },
        );
        const inner = frame.firstElementChild;
        if (inner) reveal.from(inner, { scale: 1.25, duration: 1, ease: EASE.reveal }, 0);
      });

      gsap.from(rows, {
        y: 20,
        opacity: 0,
        duration: DURATION.base,
        ease: EASE.out,
        stagger: STAGGER.base,
        scrollTrigger: { trigger: rows[0]?.parentElement, start: 'top 85%', once: true },
      });

      // La empanada es un sticker: no se mueve (decisión de Sami; los stickers son fijos).

      // Columnas en sentido opuesto (decisión de Sami, en lugar de las dos velocidades de la
      // coreografía): la sección se fija y, mientras dura, la columna A baja y la B sube.
      // Sin fijarla no se puede: con el scroll nativo todo sube, solo cambia la velocidad.
      gsap.matchMedia().add('(min-width: 1024px)', () => {
        // Con el pin, el texto ya está quieto: se apaga el sticky, que si no se pelearía con el pin
        // y empujaría el texto hacia abajo al soltarse la sección.
        root.classList.add('is-pinned');
        gsap
          .timeline({
            defaults: { ease: EASE.scrub },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: '+=1200',
              pin: true,
              scrub: SCRUB.pin,
              anticipatePin: 1,
            },
          })
          .fromTo('.column-a', { y: -600 }, { y: 200 }, 0)
          .fromTo('.column-b', { y: 400 }, { y: -600 }, 0);
        // El pin añade espacio a la página: los triggers de más abajo se recalculan con él.
        ScrollTrigger.refresh();
        return () => root.classList.remove('is-pinned');
      });
    }, root);
  }
}
