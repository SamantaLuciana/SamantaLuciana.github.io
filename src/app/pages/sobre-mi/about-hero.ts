import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import type { gsap } from 'gsap';
import { Polaroid } from '../../components/polaroid';
import { ABOUT_HERO } from '../../data/about';
import { DURATION, EASE, SCRUB, STAGGER } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { Preloader } from '../../services/preloader';
import { ScrollService } from '../../services/scroll';

@Component({
  selector: 'app-about-hero',
  imports: [NgOptimizedImage, Polaroid],
  template: `
    <section>
      <div class="stage">
        <!-- Collage decorativo. Cada polaroid lleva tres capas: la de fuera la coloca y la gira
             (CSS), "fall" es la de la entrada y "drift" la del scroll. Así no se pisan. -->
        <div class="collage">
          @for (polaroid of content.polaroids; track polaroid.caption) {
            <!-- Posición con variables CSS (escritorio y móvil): un left/top en línea no se
                 podría cambiar desde la media query. -->
            <div
              class="item polaroid"
              [class.desktop-only]="!polaroid.mobile"
              [style.--left.px]="polaroid.left"
              [style.--top.px]="polaroid.top"
              [style.--rotate.deg]="polaroid.rotate"
              [style.--m-left.px]="polaroid.mobile?.left"
              [style.--m-top.px]="polaroid.mobile?.top"
              [style.--m-rotate.deg]="polaroid.mobile?.rotate"
              [style.--m-width.px]="polaroid.mobile?.width"
              [style.--m-photo-height.px]="polaroid.mobile?.photoHeight"
              [style.--m-chin.px]="polaroid.mobile?.chin"
            >
              <div class="fall">
                <div class="drift" [attr.data-speed]="polaroid.speed">
                  <app-polaroid
                    [label]="polaroid.label"
                    [caption]="polaroid.caption"
                    [tone]="polaroid.tone"
                    [width]="polaroid.width"
                    [photoHeight]="polaroid.photoHeight"
                    [inset]="polaroid.inset"
                    [chin]="polaroid.chin"
                    [photo]="polaroid.photo"
                    [priority]="polaroid.priority ?? false"
                  />
                </div>
              </div>
            </div>
          }
          <!-- El marco recorta los lados de la imagen cuadrada: el diseño la muestra a 120 × 220. -->
          <span
            class="item sticker"
            [style.--left.px]="content.sticker.left"
            [style.--top.px]="content.sticker.top"
            [style.rotate.deg]="content.sticker.rotate"
            [style.width.px]="content.sticker.displayWidth"
            [style.height.px]="content.sticker.displayHeight"
          >
            <img
              [ngSrc]="content.sticker.src"
              alt=""
              [width]="content.sticker.width"
              [height]="content.sticker.height"
              [style.width.px]="content.sticker.displayHeight"
              [style.height.px]="content.sticker.displayHeight"
            />
          </span>
        </div>

        <div class="title">
          <p class="eyebrow">{{ content.eyebrow }}</p>
          <h1>
            @for (line of content.titleLines; track line) {
              <!-- Cada línea sube desde dentro de una máscara (overflow recortado). -->
              <span class="line"
                ><span class="line-inner">{{ line }}</span></span
              >
            }
          </h1>
        </div>

        <div class="footer">
          <p class="intro">{{ content.intro }}</p>
          <nav aria-label="Capítulos">
            <ol>
              @for (chapter of content.index; track chapter.target) {
                <li>
                  <a [href]="'#' + chapter.target" (click)="goTo(chapter.target, $event)">{{
                    chapter.label
                  }}</a>
                </li>
              }
              <li aria-hidden="true">↓ Scroll</li>
            </ol>
          </nav>
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: 0 0 var(--radius-xl) var(--radius-xl);
      background: var(--color-brand-primary);
    }
    .stage {
      position: relative;
      max-width: var(--breakpoint-xl);
      height: 1000px;
      margin-inline: auto;
    }
    /* Mide siempre 1440 × 1000, sujeto a la derecha, y encoge desde esa esquina: entre 1024 y 1439px
       ninguna polaroid se sale ni pisa el titular. El top lo baja lo que encoge, para no meter
       las fotos debajo del menú. */
    .collage {
      position: absolute;
      top: calc(110px * (1 - var(--stage-scale)));
      right: 0;
      width: 1440px;
      height: 1000px;
      scale: var(--stage-scale);
      transform-origin: top right;
    }
    /* Todo se coloca desde su esquina superior izquierda, como en el diseño. */
    .item {
      position: absolute;
      transform-origin: 0 0;
    }
    .polaroid {
      left: var(--left);
      top: var(--top);
      rotate: var(--rotate);
    }
    /* Colocado con variables: NgOptimizedImage borra inset, y con él cualquier left/top en línea. */
    .sticker {
      left: var(--left);
      top: var(--top);
      overflow: clip;
    }
    .sticker img {
      position: absolute;
      left: 50%;
      max-width: none;
      translate: -50% 0;
    }
    .title {
      position: absolute;
      bottom: 120px;
      left: var(--spacing-gutter);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
    }
    h1 {
      margin: 0;
      font-size: clamp(var(--text-heading-lg), 11.2vw, var(--text-display-lg));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    /* Máscara de cada línea. El relleno deja sitio a las colas de la g y a los acentos,
       que si no quedarían recortados por el interlineado tan apretado. */
    .line {
      display: block;
      margin-block: -0.1em -0.15em;
      padding-block: 0.1em 0.15em;
      overflow: clip;
    }
    .line-inner {
      display: block;
    }
    .footer {
      position: absolute;
      right: var(--spacing-gutter);
      bottom: 48px;
      left: var(--spacing-gutter);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .intro {
      flex-shrink: 0;
      width: 520px;
      margin: 0;
      font-size: var(--text-body);
      letter-spacing: var(--tracking-body);
      line-height: var(--leading-snug);
    }
    ol {
      display: flex;
      gap: var(--spacing-6);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 18px;
      text-transform: uppercase;
    }
    li a {
      color: inherit;
      text-decoration: none;
    }
    li a:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · S0): collage arriba, titular y bajada abajo. */
    @media (max-width: 1023px) {
      .stage {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        gap: 18px;
        max-width: 640px;
        height: 760px;
        padding: 0 var(--spacing-gutter) 36px;
      }
      /* Las posiciones del collage móvil son las de 390px: se centra y, si no cabe, encoge. */
      .collage {
        top: 0;
        right: auto;
        left: 50%;
        width: 390px;
        height: 420px;
        margin-left: calc(-195px * var(--phone-scale));
        scale: var(--phone-scale);
        transform-origin: top left;
      }
      /* Medidas exactas de Paper: marco de 8px, sin pie y sombra más corta. */
      .polaroid {
        left: var(--m-left);
        top: var(--m-top);
        rotate: var(--m-rotate);
        --polaroid-width: var(--m-width);
        --polaroid-photo-height: var(--m-photo-height);
        --polaroid-inset: 8px;
        --polaroid-chin: var(--m-chin);
        --polaroid-caption: none;
        --polaroid-shadow: 0 16px 32px rgb(40 40 40 / 0.2);
      }
      .desktop-only {
        display: none;
      }
      /* El obelisco no está en el diseño móvil: con poco sitio taparía las fotos. */
      .sticker {
        display: none;
      }
      .title {
        position: static;
        gap: 18px;
      }
      .footer {
        position: static;
        display: block;
      }
      .eyebrow {
        font-weight: var(--font-weight-medium);
      }
      /* Paper usa 64px con «Una porteña»; «Una argentina» mide 362px a 64px y no cabe en 342.
         A 56px (heading-md) entra en dos líneas, como en el diseño. */
      h1 {
        font-size: var(--text-heading-md);
      }
      .intro {
        flex-shrink: 1;
        width: auto;
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      /* El índice de capítulos tampoco: lo sustituyen los chips del capítulo 01. */
      .footer nav {
        display: none;
      }
    }
  `,
})
export class AboutHero {
  private readonly scroll = inject(ScrollService);
  private readonly motion = inject(MotionService);
  private readonly preloader = inject(Preloader);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly content = ABOUT_HERO;

  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      // Deshace todas las animaciones y triggers creados por esta sección.
      this.context?.revert();
    });
  }

  /** Baja al capítulo sin añadir #capitulo a la dirección. */
  protected goTo(id: string, event: Event): void {
    event.preventDefault();
    this.scroll.toSection(id);
  }

  /**
   * Coreografía del hero (ver docs/coreografia-sobre-mi.md, bloque S0):
   * - Al cargar: el titular sube por líneas y las polaroids caen.
   * - Al hacer scroll (solo escritorio): las polaroids se separan a distintas velocidades.
   * Con movimiento reducido no se anima nada: el contenido ya está en su sitio.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const { gsap } = await this.motion.load();
    if (this.destroyed) return;

    const root = this.host;
    const lines = root.querySelectorAll<HTMLElement>('.line-inner');
    const falls = root.querySelectorAll<HTMLElement>('.fall');
    const drifts = root.querySelectorAll<HTMLElement>('.drift');
    const title = root.querySelector<HTMLElement>('.title');
    const section = root.querySelector<HTMLElement>('section');

    this.context = gsap.context(() => {
      // Entrada, en cualquier tamaño de pantalla. En pausa hasta que el preloader empieza a
      // abrirse (spec 016): si no, ocurriría debajo de él.
      const entrance = [
        gsap.from(lines, {
          yPercent: 110,
          duration: DURATION.slow,
          ease: EASE.reveal,
          stagger: 0.12,
          paused: true,
        }),
        gsap.from(falls, {
          y: -120,
          rotation: (index: number) => (index % 2 === 0 ? -20 : 20),
          opacity: 0,
          duration: DURATION.slow,
          ease: EASE.spring,
          stagger: 0.1,
          delay: 0.3,
          paused: true,
        }),
      ];
      void this.preloader.opening.then(() => entrance.forEach((tween) => tween.play()));

      // Scroll: pins y parallax solo desde 1024px.
      gsap.matchMedia().add('(min-width: 1024px)', () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: SCRUB.base,
          },
        });
        drifts.forEach((drift) => {
          const speed = Number(drift.dataset['speed'] ?? 1);
          timeline.to(drift, { y: -240 * speed, rotation: 8, ease: EASE.scrub }, 0);
        });
        timeline.to(title, { y: -80, opacity: 0.3, ease: EASE.scrub }, 0);
      });
    }, root);
  }
}
