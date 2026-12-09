import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import type { gsap } from 'gsap';
import { Polaroid } from '../../components/polaroid';
import { MADRID } from '../../data/about-story';
import { EASE } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { MOBILE, riseLines } from './mobile-motion';

/** G4 · Madrid. Titular partido a los lados, foto grande en el centro y dos polaroids pequeñas. */
@Component({
  selector: 'app-about-madrid',
  imports: [NgOptimizedImage, Polaroid],
  template: `
    <section id="madrid">
      <div class="stage">
        <p class="headline left">{{ content.headlineLeft }}</p>
        <p class="headline right">{{ content.headlineRight }}</p>

        <!-- Cuadrícula de fotos pequeñas; los huecos sin foto llevan un recuadro de color. -->
        <figure class="photo">
          <ul class="mosaic" role="list">
            @for (tile of tiles; track $index) {
              <li [class]="'tile tone-' + tile.tone">
                @if (tile.photo; as image) {
                  <img [ngSrc]="image.src" [alt]="image.alt" fill [style.object-position]="image.focus" />
                }
              </li>
            }
          </ul>
          <figcaption>{{ content.photo.tag }}</figcaption>
        </figure>

        @for (mini of content.minis; track mini.left) {
          <app-polaroid
            class="mini"
            [style.--left.px]="mini.left"
            [style.--top.px]="mini.top"
            [style.rotate.deg]="mini.rotate"
            [tone]="mini.tone"
            [width]="mini.width"
            [photoHeight]="mini.photoHeight"
            [photo]="mini.photo"
            [inset]="8"
            [chin]="28"
          />
        }

        <div class="foot">
          <p class="text">{{ content.text }}</p>
          <p class="label years">{{ content.years }}</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    .stage {
      position: relative;
      max-width: var(--breakpoint-xl);
      /* 1100px en el diseño: 500 fijos (titulares y pie) más la foto, que encoge. */
      height: calc(500px + 600px * var(--stage-scale));
      margin-inline: auto;
    }
    .headline {
      position: absolute;
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .left {
      top: 120px;
      left: var(--spacing-gutter);
    }
    .right {
      top: 210px;
      right: var(--spacing-gutter);
      color: var(--color-text-accent);
    }
    .photo {
      position: absolute;
      top: 340px;
      left: calc(200px * var(--stage-scale));
      box-sizing: border-box;
      width: calc(1040px * var(--stage-scale));
      height: calc(600px * var(--stage-scale));
      margin: 0;
      /* Marco gris fino (4px) y parejo: la curva de fuera es la de las fotos más el grosor. */
      padding: var(--spacing-1);
      overflow: clip;
      border-radius: calc(var(--radius-sm) + var(--spacing-1));
      background: var(--color-neutral-300);
    }
    /* 12 fotos: 6 columnas × 2 filas que llenan el contenedor. Así cada hueco es vertical, como
       casi todas las fotos, y se recortan poco. (Se probó 4 × 3, más cuadrado, y se descartó.) */
    .mosaic {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: var(--spacing-1);
      height: 100%;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .tile {
      position: relative;
      overflow: clip;
      border-radius: var(--radius-sm);
    }
    /* Recorte algo por encima del centro: en casi todas, la cara está en la mitad de arriba. */
    .tile img {
      object-fit: cover;
      object-position: 50% 35%;
    }
    .tone-pink {
      background: var(--color-pink-100);
    }
    .tone-yellow {
      background: var(--color-yellow-100);
    }
    .tone-teal {
      background: var(--color-teal-100);
    }
    .tone-orange {
      background: var(--color-orange-100);
    }
    /* La etiqueta va sobre las fotos, en una píldora oscura para que se lea encima de cualquiera. */
    figcaption {
      position: absolute;
      right: var(--spacing-6);
      bottom: var(--spacing-6);
      padding: 6px 12px;
      border-radius: var(--radius-full);
      background: rgb(40 40 40 / 0.7);
      color: var(--color-text-inverse);
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 18px;
      text-transform: uppercase;
    }
    /* Encogen con la foto y se mantienen en el mismo punto respecto a ella (que empieza en 340px). */
    .mini {
      position: absolute;
      left: calc(var(--left) * var(--stage-scale));
      top: calc(340px + (var(--top) - 340px) * var(--stage-scale));
      scale: var(--stage-scale);
      transform-origin: 0 0;
    }
    .foot {
      position: absolute;
      right: var(--spacing-gutter);
      bottom: 56px;
      left: var(--spacing-gutter);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .text {
      flex-shrink: 0;
      width: 560px;
      margin: 0;
      line-height: var(--leading-body);
    }
    .years {
      color: var(--color-text-secondary);
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · G4): titular en dos líneas, contenedor de 420px de alto
       y sin las polaroids sueltas. La cuadrícula pasa a 3 columnas × 4 filas (12 huecos): con 6
       columnas en 342px las fotos serían diminutas. */
    @media (max-width: 1023px) {
      .stage {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-6);
        max-width: 640px;
        height: auto;
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .headline,
      .photo,
      .foot {
        position: static;
      }
      .headline {
        font-size: var(--text-heading-md);
      }
      .left {
        margin-bottom: calc(var(--spacing-1) - var(--spacing-6));
      }
      .right {
        align-self: flex-end;
      }
      /* relative: la píldora «02 — Madrid» se coloca dentro del contenedor. */
      .photo {
        position: relative;
        inset: auto;
        width: 100%;
        height: 420px;
        border-radius: calc(var(--radius-sm) + var(--spacing-1));
      }
      .mosaic {
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(4, 1fr);
      }
      .tile:nth-child(n + 13) {
        display: none;
      }
      figcaption {
        right: var(--spacing-4);
        bottom: var(--spacing-4);
      }
      .mini {
        display: none;
      }
      .foot {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-6);
      }
      .text {
        width: auto;
        flex-shrink: 1;
        font-size: var(--text-body-sm);
      }
      .years {
        font-size: var(--text-caption);
        line-height: 16px;
      }
    }
  `,
})
export class AboutMadrid {
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private context?: gsap.Context;
  private destroyed = false;

  protected readonly content = MADRID;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  /**
   * Móvil (spec 010): los dos titulares suben por líneas y el mosaico crece de 0,85 a 1 mientras
   * entra en pantalla (scrub, sin pin). La apertura a pantalla completa de escritorio es la spec 006.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const kit = await this.motion.load();
    if (this.destroyed) return;
    const { gsap } = kit;
    const root = this.host;

    this.context = gsap.context(() => {
      gsap.matchMedia().add(MOBILE, () => {
        const headlines = [...root.querySelectorAll<HTMLElement>('.headline')];
        const undo = headlines.length ? riseLines(kit, headlines) : undefined;
        const photo = root.querySelector<HTMLElement>('.photo');
        gsap.fromTo(
          photo,
          { scale: 0.85 },
          { scale: 1, ease: EASE.scrub, scrollTrigger: { trigger: photo, start: 'top bottom', end: 'center center', scrub: true } },
        );
        return undo;
      });
    }, root);
  }

  /** Los huecos de la cuadrícula: las fotos que haya y, en el resto, un color que va rotando. */
  protected readonly tiles = Array.from({ length: MADRID.mosaic.slots }, (_, i) => ({
    photo: MADRID.mosaic.photos[i],
    tone: TILE_TONES[i % TILE_TONES.length],
  }));
}

const TILE_TONES = ['pink', 'yellow', 'teal', 'orange'] as const;
