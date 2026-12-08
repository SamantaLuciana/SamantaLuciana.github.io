import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { StorySticker } from '../data/about-story';

/**
 * Ilustración decorativa colocada desde su esquina superior izquierda, con su giro.
 * Se posiciona respecto al contenedor posicionado más cercano.
 */
@Component({
  selector: 'app-sticker',
  imports: [NgOptimizedImage],
  // Con variables CSS y no con left/top en línea: así la sección puede recolocarlo (p. ej. en móvil).
  host: {
    '[style.--left.px]': 'sticker().left',
    '[style.--top.px]': 'sticker().top',
    '[style.--rotate.deg]': 'sticker().rotate',
    '[style.--width.px]': 'sticker().displayWidth',
    '[style.--height.px]': 'sticker().displayHeight',
    'aria-hidden': 'true',
  },
  template: `
    <img [ngSrc]="sticker().src" alt="" [width]="sticker().width" [height]="sticker().height" />
  `,
  styles: `
    :host {
      position: absolute;
      left: var(--left);
      top: var(--top);
      display: block;
      width: var(--width);
      height: var(--height);
      rotate: var(--rotate);
      transform-origin: 0 0;
      pointer-events: none;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  `,
})
export class Sticker {
  readonly sticker = input.required<StorySticker>();
}
