import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import type { gsap } from 'gsap';
import { Photo } from '../../components/photo';
import { CULTURE } from '../../data/about-story';
import { DURATION, EASE, SCRUB } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { MOBILE, riseLines } from './mobile-motion';

/** G1 · Cultura. Galería horizontal: en estático es una fila de tarjetas que se sale por la derecha. */
@Component({
  selector: 'app-about-culture',
  imports: [Photo],
  template: `
    <section id="cultura">
      <div class="stage">
        <header class="head">
          <div class="title">
            <p class="label accent">{{ content.eyebrow }}</p>
            <h2>{{ content.title }}</h2>
          </div>
          <p class="intro">{{ content.intro }}</p>
        </header>

        <!-- En móvil es un carrusel con scroll-snap: se desliza con el dedo (o con las flechas, con foco). -->
        <ul
          class="track"
          role="list"
          tabindex="0"
          [attr.aria-label]="content.title + ': fotos'"
          (scroll)="onSwipe($event)"
        >
          @for (card of content.cards; track $index; let index = $index) {
            <li [style.--width.px]="card.width" [style.--offset.px]="card.offsetTop">
              <figure>
                <app-photo
                  [label]="card.photo.label"
                  [tone]="card.photo.tone"
                  [height]="card.photo.height"
                  [photo]="card.photo.photo"
                />
                <figcaption>
                  <span class="number">{{ pad(index + 1) }}</span>
                  <span>{{ card.caption }}</span>
                </figcaption>
              </figure>
            </li>
          }
        </ul>

        <div class="progress">
          <p class="count">{{ pad(current()) }} / {{ pad(content.cards.length) }}</p>
          <div class="bar" aria-hidden="true">
            <div class="fill" [style.width.%]="(current() / content.cards.length) * 100"></div>
          </div>
          <p class="hint label">
            <span class="desktop-only">{{ content.hint }}</span>
            <span class="mobile-only">{{ content.hintMobile }}</span>
          </p>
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
    .head {
      position: absolute;
      top: 96px;
      right: var(--spacing-gutter);
      left: var(--spacing-gutter);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .title {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
    }
    .accent {
      color: var(--color-text-accent-inverse);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .intro {
      flex-shrink: 0;
      width: 400px;
      margin: 0;
      color: var(--color-text-inverse-secondary);
      line-height: var(--leading-body);
    }
    .track {
      position: absolute;
      top: 330px;
      left: var(--spacing-gutter);
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-8);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .track li {
      flex-shrink: 0;
      box-sizing: border-box;
      width: var(--width);
      padding-top: var(--offset);
    }
    figure {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
      margin: 0;
    }
    figcaption {
      display: flex;
      gap: var(--spacing-4);
      font-size: var(--text-body-sm);
      line-height: 20px;
    }
    .number {
      color: var(--color-text-inverse-tertiary);
    }
    .progress {
      position: absolute;
      right: var(--spacing-gutter);
      bottom: 56px;
      left: var(--spacing-gutter);
      display: flex;
      align-items: center;
      gap: var(--spacing-6);
    }
    .count {
      margin: 0;
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 18px;
    }
    .bar {
      display: flex;
      flex: 1;
      height: 2px;
      background: var(--color-border-inverse);
    }
    .fill {
      height: 2px;
      background: var(--color-brand-primary);
    }
    .hint {
      color: var(--color-text-inverse-secondary);
    }
    .mobile-only {
      display: none;
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · G1): carrusel con scroll-snap, tarjetas de 280px con la
       siguiente asomando por la derecha, todas con fotos de 340px de alto. */
    @media (max-width: 1023px) {
      .stage {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-8);
        max-width: 640px;
        height: auto;
        padding: var(--spacing-16) 0 var(--spacing-12) var(--spacing-gutter);
      }
      .head,
      .track,
      .progress {
        position: static;
      }
      .head {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-3);
        padding-right: var(--spacing-gutter);
      }
      .title {
        gap: var(--spacing-3);
      }
      h2 {
        font-size: var(--text-heading-md);
      }
      .intro {
        width: auto;
        flex-shrink: 1;
        font-size: var(--text-body-sm);
      }
      .track {
        gap: var(--spacing-3);
        padding-right: var(--spacing-gutter);
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scroll-padding-left: 0;
        scrollbar-width: none;
        --photo-height: 340px;
      }
      .track::-webkit-scrollbar {
        display: none;
      }
      .track li {
        width: 280px;
        padding-top: 0;
        scroll-snap-align: start;
      }
      figure {
        gap: var(--spacing-3);
      }
      figcaption {
        gap: var(--spacing-3);
      }
      .progress {
        gap: var(--spacing-4);
        padding-right: var(--spacing-gutter);
      }
      .hint {
        font-size: var(--text-caption);
        line-height: 16px;
      }
      .desktop-only {
        display: none;
      }
      .mobile-only {
        display: inline;
      }
    }
  `,
})
export class AboutCulture {
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly content = CULTURE;
  /** Tarjeta más centrada (1, 2…), para el contador. */
  protected readonly current = signal(1);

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
   * Carrusel de móvil: el contador sigue a la tarjeta que queda pegada a la izquierda. En
   * escritorio la fila no tiene scroll propio (la mueve GSAP), así que esto no se dispara.
   */
  protected onSwipe(event: Event): void {
    const track = event.target as HTMLElement;
    const card = track.querySelector('li');
    if (!card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0');
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    this.current.set(atEnd ? this.content.cards.length : Math.round(track.scrollLeft / step) + 1);
  }

  /**
   * Coreografía de Cultura (bloque G1), solo en escritorio:
   * - Pin: la sección se fija y el scroll vertical desliza la fila de tarjetas hacia la izquierda.
   * - Ese desplazamiento hace de "containerAnimation" para lo de dentro: parallax de cada foto,
   *   tarjetas que se enderezan al llegar al centro y pies que aparecen al cruzar el 80%.
   * - La palabra del fondo va en sentido contrario (0,3 de velocidad) y la barra rosa se llena.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const kit = await this.motion.load();
    const { gsap, ScrollTrigger } = kit;
    if (this.destroyed) return;

    const root = this.host;
    const section = root.querySelector<HTMLElement>('section');
    const track = root.querySelector<HTMLElement>('.track');
    const fill = root.querySelector<HTMLElement>('.fill');
    const cards = [...root.querySelectorAll<HTMLElement>('.track > li')];
    if (!section || !track) return;

    this.context = gsap.context(() => {
      // Móvil (spec 010): sin pin. El título sube por líneas y, en cuanto el carrusel asoma, cada
      // tarjeta aparece con un fundido y sube un poco, una vez y escalonadas de izquierda a derecha.
      // Primero se revelaban con clip-path, pero en un iPhone real las fotos no aparecían: Safari no
      // repinta bien un clip-path que cambia dentro de un contenedor con scroll horizontal. Opacidad
      // y transform sí. Se dispara al asomar ('top bottom') para que nunca se queden ocultas.
      gsap.matchMedia().add(MOBILE, () => {
        const title = root.querySelector<HTMLElement>('h2');
        const undo = title ? riseLines(kit, [title]) : undefined;
        gsap.from(cards, {
          y: 24,
          opacity: 0,
          duration: DURATION.slow,
          ease: EASE.reveal,
          stagger: 0.12,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: track, start: 'top bottom', once: true },
        });
        return undo;
      });

      gsap.matchMedia().add('(min-width: 1024px)', () => {
        // Cuánto hay que desplazar la fila para que la última tarjeta quede a un margen del borde
        // derecho. Se mide con offsetLeft (la maqueta) y no con getBoundingClientRect: este último
        // incluye el desplazamiento que GSAP ya le ha aplicado y daría un recorrido equivocado.
        const distance = () => {
          const stageLeft = track.parentElement?.getBoundingClientRect().left ?? 0;
          const margin = track.offsetLeft;
          return Math.max(0, stageLeft + margin + track.scrollWidth - (innerWidth - margin));
        };

        gsap.set(fill, { width: '100%', scaleX: 0, transformOrigin: 'left center' });

        const slide = gsap.timeline({
          defaults: { ease: EASE.scrub },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: SCRUB.pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // La última tarjeta nunca llega al centro (la fila se para con ella en el borde):
            // al final del recorrido cuenta como activa.
            onUpdate: (self) =>
              this.current.set(self.progress > 0.98 ? cards.length : this.centeredCard(cards) + 1),
          },
        });
        slide
          .to(track, { x: () => -distance() }, 0)
          .to(fill, { scaleX: 1 }, 0);

        cards.forEach((card) => {
          const inner = card.querySelector<HTMLElement>('app-photo .frame > *');
          const caption = card.querySelector('figcaption');

          if (inner) {
            // Una foto real se agranda al 116% para que el parallax interno no deje ver los bordes.
            if (inner.tagName === 'IMG') gsap.set(inner, { scale: 1.16 });
            gsap.fromTo(
              inner,
              { xPercent: -8 },
              {
                xPercent: 8,
                ease: EASE.scrub,
                scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
              },
            );
          }

          gsap.fromTo(
            card,
            { rotation: 3 },
            {
              rotation: 0,
              ease: EASE.scrub,
              scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'center center', scrub: true },
            },
          );

          if (caption) {
            gsap.from(caption, {
              y: 20,
              opacity: 0,
              duration: DURATION.base,
              ease: EASE.out,
              scrollTrigger: {
                trigger: card,
                containerAnimation: slide,
                start: 'left 80%',
                toggleActions: 'play none none reverse',
              },
            });
          }
        });

        // El pin añade espacio a la página: los triggers de más abajo se recalculan con él.
        ScrollTrigger.refresh();
        return () => this.current.set(1);
      });
    }, root);
  }

  /** Índice de la tarjeta cuyo centro está más cerca del centro de la pantalla. */
  private centeredCard(cards: HTMLElement[]): number {
    const middle = innerWidth / 2;
    let best = 0;
    let bestDistance = Infinity;
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distanceToMiddle = Math.abs(rect.left + rect.width / 2 - middle);
      if (distanceToMiddle < bestDistance) {
        bestDistance = distanceToMiddle;
        best = index;
      }
    });
    return best;
  }
}
