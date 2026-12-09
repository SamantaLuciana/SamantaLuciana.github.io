import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import type { gsap } from 'gsap';
import { Photo } from '../../components/photo';
import { Sticker } from '../../components/sticker';
import { CUSTOMS, DeckCard } from '../../data/about-story';
import { DURATION, EASE, SCRUB } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { MOBILE, riseLines } from './mobile-motion';

/** G3 · Costumbres. Lista de costumbres a la izquierda y un mazo de polaroids apilado a la derecha. */
@Component({
  selector: 'app-about-customs',
  imports: [Photo, Sticker],
  template: `
    <section id="costumbres">
      <div class="stage">
        <div class="text">
          <p class="label">{{ content.eyebrow }}</p>
          <h2>{{ content.title }}</h2>
          <ol class="list">
            @for (item of content.items; track item.title; let index = $index) {
              <li [class.active]="index === active()">
                <span class="number">{{ pad(index + 1) }}</span>
                <div class="entry">
                  <p class="entry-title">{{ item.title }}</p>
                  @if (item.description) {
                    <!-- Se abre al activarse (alto automático con una rejilla, sin animar height). -->
                    <div class="entry-more">
                      <p class="entry-description">{{ item.description }}</p>
                    </div>
                  }
                </div>
              </li>
            }
          </ol>
        </div>

        <!-- Mazo: en el HTML van de la más baja a la más alta, así la última queda encima. -->
        <!-- En móvil se desliza con el dedo (pointer events): ver onPointer*. -->
        <div
          class="deck"
          aria-hidden="true"
          [class.dragging]="drag() !== null"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp()"
          (pointercancel)="onPointerUp()"
          (dragstart)="$event.preventDefault()"
        >
          @for (card of cards; track $index; let index = $index) {
            <figure
              class="card"
              [class.top]="$last"
              [class.gone]="cards.length - 1 - index < active()"
              [class.current]="cards.length - 1 - index === active()"
              [style.--drag.px]="cards.length - 1 - index === active() ? (drag() ?? 0) : 0"
              [attr.data-depth]="cards.length - 1 - index - active()"
              [style.--left.px]="card.left"
              [style.--top.px]="card.top"
              [style.--rotate.deg]="card.rotate"
            >
              <app-photo
                [label]="card.label"
                [tone]="card.tone"
                [height]="460"
                [photo]="card.photo"
                [position]="card.position"
              />
              <figcaption>
                <span class="name">{{ card.name }}</span>
                <span class="counter">{{ pad(cards.length - index) }} / {{ pad(cards.length) }}</span>
              </figcaption>
            </figure>
          }
        </div>

        <!-- Móvil: pie de la costumbre activa y puntos (que también sirven para saltar de carta). -->
        <div class="now" aria-live="polite">
          <p class="now-title">{{ pad(active() + 1) }} · {{ content.items[active()].title }}</p>
          @if (content.items[active()].description; as description) {
            <p class="now-description">{{ description }}</p>
          }
        </div>
        <div class="dots">
          @for (item of content.items; track item.title; let index = $index) {
            <button
              type="button"
              [class.on]="index === active()"
              [attr.aria-label]="'Costumbre ' + (index + 1) + ': ' + item.title"
              [attr.aria-current]="index === active() ? 'true' : null"
              (click)="active.set(index)"
            ></button>
          }
        </div>

        <!-- Sticker: no se mueve (regla de Sami), aunque la coreografía lo hacía entrar en la carta 02. -->
        <app-sticker [sticker]="content.sticker" />
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: var(--radius-xl);
      background: var(--color-brand-secondary);
    }
    .stage {
      position: relative;
      max-width: var(--breakpoint-xl);
      height: 1000px;
      margin-inline: auto;
    }
    .text {
      position: absolute;
      top: 120px;
      left: var(--spacing-gutter);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
      width: calc(560px * var(--stage-scale));
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .list {
      margin: 0;
      padding: var(--spacing-6) 0 0;
      list-style: none;
    }
    .list li {
      position: relative;
      display: flex;
      align-items: baseline;
      gap: var(--spacing-6);
      padding-block: 18px;
      border-top: 1px solid color-mix(in srgb, var(--color-bg-inverse) 25%, transparent);
      opacity: 0.55;
      transition: opacity 0.4s ease;
    }
    .list li:last-child {
      border-bottom: 1px solid color-mix(in srgb, var(--color-bg-inverse) 25%, transparent);
    }
    /* Borde superior que se rellena de izquierda a derecha al activarse (scaleX, no width). */
    .list li::before {
      content: '';
      position: absolute;
      top: -1px;
      right: 0;
      left: 0;
      height: 2px;
      background: var(--color-border-default);
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform 0.5s ease;
    }
    .list li.active {
      opacity: 1;
    }
    .list li.active::before {
      transform: scaleX(1);
    }
    .number {
      flex-shrink: 0;
      width: 32px;
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      line-height: 18px;
    }
    .entry {
      display: flex;
      flex-direction: column;
    }
    .entry-title {
      margin: 0;
      font-size: var(--text-lead);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: 32px;
      transition:
        font-size 0.4s ease,
        line-height 0.4s ease;
    }
    .active .entry-title {
      font-size: var(--text-heading-sm);
      line-height: 44px;
    }
    .entry-more {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      transition:
        grid-template-rows 0.4s ease,
        opacity 0.4s ease;
    }
    .active .entry-more {
      grid-template-rows: 1fr;
      opacity: 1;
    }
    .entry-description {
      min-height: 0;
      overflow: hidden;
      margin: 0;
      padding-top: var(--spacing-2);
      font-size: var(--text-body-sm);
      line-height: var(--leading-body);
    }
    /* Sujeto a la derecha (a 100px en 1440) y encoge desde esa esquina, con sus cartas. */
    .deck {
      position: absolute;
      top: 150px;
      right: calc(100px * var(--stage-scale));
      width: 560px;
      height: 720px;
      scale: var(--stage-scale);
      transform-origin: top right;
    }
    .stage app-sticker {
      left: calc(100% - 1440px + var(--left));
    }
    .card {
      position: absolute;
      top: var(--top);
      left: var(--left);
      rotate: var(--rotate);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
      width: 440px;
      margin: 0;
      padding: var(--spacing-4) var(--spacing-4) 20px;
      border-radius: var(--radius-sm);
      background: var(--color-bg-surface);
      box-shadow: 0 24px 48px rgb(40 40 40 / 0.2);
      transform-origin: 0 0;
    }
    .card.top {
      box-shadow: 0 32px 64px rgb(40 40 40 / 0.3);
    }
    .card app-photo {
      /* Marco de 8px y foto de 4px, como las polaroids. */
      --photo-radius: calc(var(--radius-sm) / 2);
    }
    figcaption {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }
    .name {
      font-size: var(--text-body-lg);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: 24px;
    }
    .counter {
      color: var(--color-text-secondary);
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      line-height: 18px;
    }
    .now,
    .dots {
      display: none;
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · G3): mazo que se desliza con el dedo, pie de la carta
       activa y puntos. La lista larga de escritorio se sustituye por el pie. */
    @media (max-width: 1023px) {
      .stage {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-8);
        max-width: 640px;
        height: auto;
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .text {
        position: static;
        gap: var(--spacing-3);
        width: auto;
      }
      h2 {
        font-size: var(--text-heading-md);
      }
      .list {
        display: none;
      }
      .deck {
        position: relative;
        top: auto;
        right: auto;
        left: auto;
        width: 100%;
        max-width: 342px;
        height: 400px;
        margin-inline: auto;
        scale: var(--phone-scale);
        transform-origin: top left;
        /* El dedo arrastra en horizontal; en vertical sigue haciendo scroll la página. */
        touch-action: pan-y;
        user-select: none;
      }
      /* Posiciones del mazo de Paper según la profundidad (0 = la de arriba): las cartas suben
         de puesto al pasar la de arriba. */
      .card {
        top: 20px;
        left: 40px;
        rotate: 8deg;
        gap: var(--spacing-3);
        width: 260px;
        padding: 12px 12px 14px;
        box-shadow: 0 16px 32px rgb(40 40 40 / 0.2);
        transform: translateX(var(--drag));
        transition:
          transform 0.45s cubic-bezier(0.165, 0.84, 0.44, 1),
          top 0.45s ease,
          left 0.45s ease,
          rotate 0.45s ease,
          opacity 0.3s ease;
        --photo-height: 270px;
      }
      .card[data-depth='1'] {
        top: 16px;
        left: 36px;
        rotate: -6deg;
      }
      .card[data-depth='0'] {
        top: 24px;
        left: 40px;
        rotate: -2deg;
        box-shadow: 0 24px 48px rgb(40 40 40 / 0.3);
      }
      /* Las fotos no reciben el puntero: si no, el navegador empieza a arrastrar la imagen y
         cancela el gesto (pointercancel). */
      .card app-photo {
        pointer-events: none;
      }
      /* Mientras se arrastra, la carta sigue al dedo sin retraso. */
      .dragging .card.current {
        transition: none;
      }
      /* Las cartas ya pasadas salen volando hacia la izquierda. */
      .card.gone {
        opacity: 0;
        transform: translate(-130%, -40px) rotate(-18deg);
        pointer-events: none;
      }
      /* Como en Paper: solo la carta de arriba muestra su pie. */
      .card:not(.current) figcaption {
        visibility: hidden;
      }
      .name {
        font-size: var(--text-body-sm);
        line-height: 20px;
      }
      .counter {
        font-size: var(--text-caption);
        line-height: 16px;
      }
      .now {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-2);
      }
      .now p {
        margin: 0;
      }
      .now-title {
        font-size: var(--text-lead);
        font-weight: var(--font-weight-bold);
        letter-spacing: var(--tracking-heading);
        line-height: 32px;
      }
      .now-description {
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      /* El botón mide 44px con el punto centrado: -19px dejan el punto a 32px del texto, como en Paper. */
      .dots {
        display: flex;
        gap: 6px;
        margin-block: -19px;
      }
      /* Punto de 6px con área táctil de 44px de alto. */
      .dots button {
        position: relative;
        width: 6px;
        height: 44px;
        padding: 0;
        border: 0;
        background: none;
        cursor: pointer;
        transition: width 0.3s ease;
      }
      .dots button::before {
        content: '';
        position: absolute;
        inset: 19px 0;
        border-radius: var(--radius-full);
        background: rgb(40 40 40 / 0.35);
      }
      .dots button.on {
        width: 20px;
      }
      .dots button.on::before {
        background: var(--color-bg-inverse);
      }
      .stage app-sticker {
        left: 6px;
        top: 450px;
        width: 104px;
        height: 104px;
        rotate: -8deg;
      }
    }
    @media (max-width: 1023px) and (prefers-reduced-motion: reduce) {
      .card,
      .dots button {
        transition: none;
      }
    }
  `,
})
export class AboutCustoms {
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly content = CUSTOMS;
  /** Cartas de la más baja a la más alta (la última es la 01, la de arriba). */
  protected readonly cards: DeckCard[] = [...CUSTOMS.deck, CUSTOMS.topCard];
  /** Costumbre activa: 0 es la primera de la lista y la carta de arriba. */
  protected readonly active = signal(0);
  /** Móvil: desplazamiento horizontal del dedo sobre la carta de arriba, o null si no se arrastra. */
  protected readonly drag = signal<number | null>(null);
  private dragStart = 0;

  /** Solo en móvil: en escritorio el mazo lo mueve el scroll (pin de GSAP). */
  private get isMobile(): boolean {
    return matchMedia('(max-width: 1023px)').matches;
  }

  protected onPointerDown(event: PointerEvent): void {
    if (!this.isMobile) return;
    this.dragStart = event.clientX;
    this.drag.set(0);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.drag() === null) return;
    this.drag.set(event.clientX - this.dragStart);
  }

  /** Más de 60px hacia la izquierda pasa a la siguiente; hacia la derecha vuelve a la anterior. */
  protected onPointerUp(): void {
    const dx = this.drag();
    if (dx === null) return;
    this.drag.set(null);
    const last = this.content.items.length - 1;
    if (dx < -60) this.active.update((index) => Math.min(index + 1, last));
    else if (dx > 60) this.active.update((index) => Math.max(index - 1, 0));
  }

  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  protected pad(value: number): string {
    return String(value).padStart(2, '0');
  }

  /**
   * Coreografía de Costumbres (bloque G3), solo en escritorio:
   * - Pin de una pantalla por carta, con "snap" a cada carta.
   * - En cada paso la carta de arriba sale volando (sube 120vh y gira hasta −18°); la siguiente se
   *   endereza a −2°, crece de 0,96 a 1 y gana sombra; las de debajo suben 4px.
   * - La lista marca la costumbre de la carta que está arriba.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const kit = await this.motion.load();
    const { gsap, ScrollTrigger } = kit;
    if (this.destroyed) return;

    const root = this.host;
    const section = root.querySelector<HTMLElement>('section');
    // Del HTML salen de abajo arriba; aquí se ordenan de arriba abajo.
    const stack = [...root.querySelectorAll<HTMLElement>('.deck .card')].reverse();
    const steps = stack.length - 1;
    if (!section || steps < 1) return;

    this.context = gsap.context(() => {
      // Móvil (spec 010): sin pin. El título sube por líneas y, al aparecer el mazo, las cartas caen
      // a su sitio de la de abajo a la de arriba, una vez. Solo se anima el desplazamiento y la
      // opacidad, y al terminar se devuelven al CSS: así el arrastre con el dedo sigue igual.
      gsap.matchMedia().add(MOBILE, () => {
        const title = root.querySelector<HTMLElement>('h2');
        const undo = title ? riseLines(kit, [title]) : undefined;
        const deck = root.querySelector<HTMLElement>('.deck');
        gsap.from([...stack].reverse(), {
          y: -70,
          opacity: 0,
          duration: DURATION.base,
          ease: EASE.out,
          stagger: 0.1,
          clearProps: 'transform,translate,rotate,opacity',
          scrollTrigger: { trigger: deck, start: 'top 80%', once: true },
        });
        return undo;
      });

      gsap.matchMedia().add('(min-width: 1024px)', () => {
        gsap.set(stack.slice(1), { scale: 0.96 });

        const deal = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            // Una pantalla de scroll por carta que sale volando.
            end: `+=${steps * 100}%`,
            pin: true,
            scrub: SCRUB.pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => this.active.set(Math.round(self.progress * steps)),
          },
        });

        // Snap a la carta más cercana. No se usa el "snap" de ScrollTrigger porque choca con el
        // scroll suave de Lenis (ScrollTrigger cree que el scroll terminó mientras Lenis aún lo
        // suaviza, y el ajuste se queda a medias). Aquí lo hace Lenis cuando el scroll se para.
        const trigger = deal.scrollTrigger;
        const snapToCard = () => {
          if (!trigger?.isActive) return;
          const card = Math.round(trigger.progress * steps);
          const y = trigger.start + ((trigger.end - trigger.start) * card) / steps;
          if (Math.abs(scrollY - y) > 2) this.motion.scrollToY(y, 0.5);
        };
        ScrollTrigger.addEventListener('scrollEnd', snapToCard);

        for (let step = 0; step < steps; step++) {
          // Los giros son ángulos finales: GSAP absorbe el giro CSS de reposo de cada carta.
          deal.to(stack[step], { y: () => -1.2 * innerHeight, rotation: -18, ease: 'power2.in', duration: 1 }, step);
          deal.to(
            stack[step + 1],
            { rotation: -2, scale: 1, boxShadow: '0px 32px 64px rgba(40, 40, 40, 0.3)', ease: EASE.scrub, duration: 1 },
            step,
          );
          const below = stack.slice(step + 2);
          if (below.length) deal.to(below, { y: '-=4', ease: EASE.scrub, duration: 1 }, step);
        }

        // El pin añade espacio a la página: los triggers de más abajo se recalculan con él.
        ScrollTrigger.refresh();
        return () => {
          ScrollTrigger.removeEventListener('scrollEnd', snapToCard);
          this.active.set(0);
        };
      });
    }, root);
  }
}
