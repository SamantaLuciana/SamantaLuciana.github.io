import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, input } from '@angular/core';
import type { gsap } from 'gsap';
import { ChapterCoverContent } from '../../data/about';
import { EASE, STAGGER } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { ScrollService } from '../../services/scroll';
import { Bubble } from '../../components/bubble';

/** Portada de un capítulo: etiqueta, título grande, introducción y subíndice de temas. */
@Component({
  selector: 'app-about-chapter',
  imports: [NgOptimizedImage, Bubble],
  template: `
    <section [id]="content().id">
      <div class="stage">
        <header class="meta">
          <p class="label">{{ content().label }}</p>
          <p class="years">{{ content().years }}</p>
        </header>

        <h2>
          @for (line of content().titleLines; track line) {
            <!-- Máscara de línea: las letras suben desde dentro (ver la coreografía, S1). -->
            <span class="line"><span class="line-inner">{{ line }}</span></span>
          }
        </h2>

        <div class="foot">
          <p class="intro">{{ content().intro }}</p>
          <nav [attr.aria-label]="'Temas del ' + content().label.toLowerCase()">
            <ul>
              @for (chip of content().chips; track chip.target; let index = $index) {
                <li>
                  <a
                    appBubble
                    [href]="'#' + chip.target"
                    [class.active]="index === content().activeChip"
                    [attr.aria-current]="index === content().activeChip ? 'true' : null"
                    (click)="goTo(chip.target, $event)"
                    ><span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span
                    ><span class="chip-letter">{{ chip.label.split('· ')[0] }}· </span>{{ chip.label.split('· ')[1] ?? chip.label }}</a
                  >
                </li>
              }
            </ul>
          </nav>
        </div>

        <img
          class="sticker"
          [ngSrc]="content().sticker.src"
          alt=""
          [width]="content().sticker.width"
          [height]="content().sticker.height"
          [style.--left.px]="content().sticker.left"
          [style.--top.px]="content().sticker.top"
          [style.--rotate.deg]="content().sticker.rotate"
          [style.--width.px]="content().sticker.displayWidth"
          [style.--height.px]="content().sticker.displayHeight"
        />
      </div>
    </section>
  `,
  styles: `
    .stage {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-16);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-40) var(--spacing-gutter) var(--spacing-24);
    }
    .meta {
      display: flex;
      align-items: baseline;
      gap: var(--spacing-6);
      padding-bottom: var(--spacing-4);
      border-bottom: 1px solid var(--color-border-default);
    }
    .label,
    .years {
      margin: 0;
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 18px;
      text-transform: uppercase;
    }
    .years {
      color: var(--color-text-secondary);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-xl), 15.3vw, var(--text-display-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    /* El relleno deja sitio a acentos y colas de letra; el margen negativo lo compensa. */
    .line {
      display: block;
      margin-block: -0.1em -0.15em;
      padding-block: 0.1em 0.15em;
      overflow: clip;
    }
    .line-inner {
      display: block;
    }
    .foot {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .intro {
      flex-shrink: 0;
      width: 620px;
      margin: 0;
      font-size: var(--text-lead);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-body);
      line-height: var(--leading-snug);
    }
    ul {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Burbuja común (styles.css), gris al 15 % como los ítems del menú (spec 014); antes el hover
       solo cambiaba el fondo. La chip activa no lleva burbuja. */
    li a {
      position: relative;
      isolation: isolate;
      display: block;
      padding: 8px var(--spacing-4);
      border: 1px solid var(--color-border-default);
      border-radius: var(--radius-full);
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      line-height: 18px;
      text-decoration: none;
    }
    li a.active {
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    li a.active .bubble {
      display: none;
    }
    /* Colocado con variables: NgOptimizedImage borra inset y con él el left/top en línea; y así
       la versión móvil puede cambiar posición y tamaño. */
    .sticker {
      position: absolute;
      /* Medido desde la derecha del escenario de 1440px: si la ventana es menor, no se sale. */
      left: calc(100% - 1440px + var(--left));
      top: var(--top);
      width: var(--width);
      height: var(--height);
      rotate: var(--rotate);
      transform-origin: 0 0;
      object-fit: cover;
    }

    @media (max-width: 1100px) {
      .foot {
        flex-direction: column;
        align-items: flex-start;
      }
      .intro {
        width: 100%;
        max-width: 620px;
      }
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · S1). */
    @media (max-width: 1023px) {
      .stage {
        gap: var(--spacing-8);
        max-width: 640px;
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .meta {
        gap: var(--spacing-4);
        padding-bottom: var(--spacing-3);
      }
      h2 {
        font-size: var(--text-heading-xl);
      }
      .foot {
        gap: var(--spacing-8);
      }
      .intro {
        font-size: var(--text-body-lg);
      }
      li a {
        position: relative;
        padding: 8px 14px;
      }
      /* En el diseño móvil los chips dicen solo «Cultura», «Comida», «Costumbres». */
      .chip-letter {
        display: none;
      }
      /* El chip mide 34px de alto; el área táctil se amplía por fuera hasta 44px sin cambiar el dibujo. */
      li a::after {
        content: '';
        position: absolute;
        inset: -5px -2px;
      }
      /* El bandoneón, más pequeño y arriba a la derecha, junto a la etiqueta del capítulo. */
      .sticker {
        left: auto;
        right: 22px;
        top: 14px;
        width: 100px;
        height: 100px;
      }
    }
  `,
})
export class AboutChapter {
  readonly content = input.required<ChapterCoverContent>();

  private readonly scroll = inject(ScrollService);
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  /** Baja al tema sin añadir #tema a la dirección. */
  protected goTo(id: string, event: Event): void {
    event.preventDefault();
    this.scroll.toSection(id);
  }

  /**
   * Coreografía de la portada (bloque S1):
   * - El título se parte en letras que suben dentro de su línea al llegar al 75% de la pantalla (una vez).
   * - El bandoneón es un sticker: no se mueve (decisión de Sami; los stickers son fijos).
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const { gsap, SplitText } = await this.motion.load();
    if (this.destroyed) return;

    const root = this.host;
    const title = root.querySelector('h2');

    this.context = gsap.context(() => {
      const split = SplitText.create(root.querySelectorAll('.line-inner'), { type: 'chars' });
      gsap.from(split.chars, {
        // 120% y no 100%: con el interlineado tan apretado, a 100% asomaría el borde de las letras.
        yPercent: 120,
        duration: 0.9,
        ease: EASE.out,
        stagger: STAGGER.chars,
        scrollTrigger: { trigger: title, start: 'top 75%', once: true },
      });
    }, root);
  }
}
