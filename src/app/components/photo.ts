import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { ImageAsset } from '../data/models';

export type PhotoTone = 'pink' | 'yellow' | 'teal' | 'orange' | 'neutral' | 'surface';

/**
 * Hueco para una foto. Sin `photo` muestra un recuadro de color con el texto `label`
 * (el marcador de posición del diseño); con `photo` muestra la foto real.
 */
@Component({
  selector: 'app-photo',
  imports: [NgOptimizedImage],
  template: `
    <div [class]="'frame tone-' + tone()" [style.--height.px]="height()">
      @if (photo(); as image) {
        <img [ngSrc]="image.src" [alt]="image.alt" fill [style.object-position]="position()" />
      } @else if (label()) {
        <span>{{ label() }}</span>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .frame {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      /* Un contenedor puede fijar otro alto con --photo-height (p. ej. todas iguales en móvil). */
      height: var(--photo-height, var(--height));
      overflow: clip;
      border-radius: var(--photo-radius, var(--radius-md));
    }
    .frame img {
      object-fit: cover;
    }
    span {
      padding-inline: var(--spacing-4);
      font-size: 11px;
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 14px;
      text-align: center;
      text-transform: uppercase;
    }
    .tone-pink {
      background: var(--color-pink-100);
      color: var(--color-pink-800);
    }
    .tone-yellow {
      background: var(--color-yellow-100);
      color: var(--color-yellow-800);
    }
    .tone-teal {
      background: var(--color-teal-100);
      color: var(--color-teal-800);
    }
    .tone-orange {
      background: var(--color-orange-100);
      color: var(--color-orange-800);
    }
    .tone-neutral {
      background: var(--color-neutral-300);
      color: var(--color-text-primary);
    }
    .tone-surface {
      background: var(--color-bg-surface);
      color: var(--color-text-secondary);
    }
  `,
})
export class Photo {
  /** Texto del marcador de posición ("Foto · Cartel fileteado"). */
  readonly label = input('');
  readonly tone = input<PhotoTone>('neutral');
  /** Alto del recuadro, en px. */
  readonly height = input.required<number>();
  /** Foto real; sin ella se ve el marcador de posición. */
  readonly photo = input<ImageAsset>();
  /**
   * Qué parte de la foto se ve cuando el recuadro la recorta (object-position), p. ej. '35% 50%'.
   * Por defecto, el centro.
   */
  readonly position = input<string>();
}
