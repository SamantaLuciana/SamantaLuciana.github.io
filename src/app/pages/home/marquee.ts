import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

interface TextItem {
  kind: 'text';
  text: string;
  /** 'lg' usa --text-display-lg; 'md' usa --text-display-md. */
  size: 'lg' | 'md';
}

interface ImageItem {
  kind: 'image';
  src: string;
  /** Tamaño intrínseco del archivo. */
  width: number;
  height: number;
  /** Tamaño con el que se muestra, en px. */
  displayWidth: number;
  displayHeight: number;
  /** Ancho que ocupa en la tira; si es menor que displayWidth, la imagen desborda centrada. */
  slot: number;
  /** Móvil (artboard «Home — Móvil»): tamaño con el que se muestra y hueco, en px. */
  mobile: { width: number; height: number; slot: number };
}

type MarqueeItem = TextItem | ImageItem;

const ITEMS: MarqueeItem[] = [
  { kind: 'image', src: 'images/marquee-acordeon.png', width: 424, height: 424, displayWidth: 212, displayHeight: 212, slot: 212, mobile: { width: 64, height: 64, slot: 64 } },
  { kind: 'text', text: 'Viviendo en', size: 'lg' },
  { kind: 'image', src: 'images/marquee-empanada.png', width: 330, height: 348, displayWidth: 165, displayHeight: 174, slot: 165, mobile: { width: 52, height: 55, slot: 52 } },
  { kind: 'text', text: 'Madrid', size: 'lg' },
  { kind: 'image', src: 'images/marquee-pajaro.png', width: 400, height: 400, displayWidth: 181, displayHeight: 181, slot: 181, mobile: { width: 56, height: 56, slot: 56 } },
  { kind: 'text', text: 'Nacida en', size: 'md' },
  // El artboard móvil no llega a mostrar el obelisco: conserva la proporción de escritorio.
  { kind: 'image', src: 'images/marquee-obelisco.png', width: 400, height: 400, displayWidth: 194, displayHeight: 194, slot: 106, mobile: { width: 60, height: 60, slot: 33 } },
  { kind: 'text', text: 'Buenos Aires', size: 'md' },
];

@Component({
  selector: 'app-marquee',
  imports: [NgOptimizedImage],
  template: `
    <section>
      <p class="sr-only">Viviendo en Madrid. Nacida en Buenos Aires.</p>
      <div class="track" aria-hidden="true">
        @for (copy of copies; track copy) {
          <div class="group">
            @for (item of items; track $index) {
              @if (item.kind === 'text') {
                <span class="text" [class.text--md]="item.size === 'md'">{{ item.text }}</span>
              } @else {
                <!-- Medidas con variables CSS: un width en línea no se podría cambiar en móvil. -->
                <span
                  class="slot"
                  [style.--slot.px]="item.slot"
                  [style.--w.px]="item.displayWidth"
                  [style.--h.px]="item.displayHeight"
                  [style.--m-slot.px]="item.mobile.slot"
                  [style.--m-w.px]="item.mobile.width"
                  [style.--m-h.px]="item.mobile.height"
                >
                  <img [ngSrc]="item.src" alt="" [width]="item.width" [height]="item.height" />
                </span>
              }
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    section {
      display: flex;
      align-items: center;
      height: 280px;
      overflow: hidden;
    }
    .track {
      display: flex;
      flex-shrink: 0;
      width: max-content;
      animation: scroll 45s linear infinite;
    }
    .group {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      gap: 20px;
      /* Mismo hueco al final para que el bucle no tenga salto. */
      padding-right: 20px;
    }
    .text {
      flex-shrink: 0;
      font-size: var(--text-display-lg);
      font-weight: var(--font-weight-bold);
      line-height: 180px;
      white-space: nowrap;
    }
    .text--md {
      font-size: var(--text-display-md);
    }
    .slot {
      display: flex;
      flex-shrink: 0;
      justify-content: center;
      width: var(--slot);
    }
    .slot img {
      flex-shrink: 0;
      width: var(--w);
      max-width: none;
      height: var(--h);
      object-fit: contain;
    }

    /* Móvil (Paper, «Home — Móvil» · Marquee): banda de 120px, letra de 56px y separación de 14px. */
    @media (max-width: 767px) {
      section {
        height: 120px;
      }
      .group {
        gap: 14px;
        padding-right: 14px;
      }
      .text,
      .text--md {
        font-size: var(--text-heading-md);
        letter-spacing: var(--tracking-display);
        line-height: var(--leading-display);
      }
      .slot {
        width: var(--m-slot);
      }
      .slot img {
        width: var(--m-w);
        height: var(--m-h);
      }
    }

    @keyframes scroll {
      to {
        transform: translateX(-50%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .track {
        animation: none;
      }
    }
  `,
})
export class Marquee {
  protected readonly items = ITEMS;
  /** Dos copias idénticas: la animación desplaza exactamente una. */
  protected readonly copies = [0, 1];
}
