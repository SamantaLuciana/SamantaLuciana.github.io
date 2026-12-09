import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { ImageAsset } from '../data/models';

export type PolaroidTone = 'yellow' | 'teal' | 'orange' | 'neutral';

/**
 * Foto con marco de polaroid. Sin `photo` muestra un recuadro de color con el texto `label`
 * (el marcador de posición del diseño); con `photo` muestra la foto real.
 */
@Component({
  selector: 'app-polaroid',
  imports: [NgOptimizedImage],
  template: `
    <figure
      [style.--width.px]="width()"
      [style.--inset.px]="inset()"
      [style.--chin.px]="chin()"
      [style.--photo-h.px]="photoHeight()"
    >
      <div [class]="'photo tone-' + tone()">
        @if (photo(); as image) {
          <img [ngSrc]="image.src" [alt]="image.alt" fill [priority]="priority()" />
        } @else {
          <span>{{ label() }}</span>
        }
      </div>
      @if (caption()) {
        <figcaption>{{ caption() }}</figcaption>
      }
    </figure>
  `,
  styles: `
    :host {
      display: block;
    }
    /* Medidas con variables: un contenedor puede cambiarlas (p. ej. en móvil) con
       --polaroid-width, --polaroid-photo-height, --polaroid-inset, --polaroid-chin,
       --polaroid-shadow y --polaroid-caption (display del pie).
       Esquinas suaves: el marco, 8px; la foto, 4px, para que el redondeo
       de dentro acompañe al de fuera. */
    figure {
      display: flex;
      flex-direction: column;
      gap: var(--polaroid-inset, var(--inset));
      width: var(--polaroid-width, var(--width));
      margin: 0;
      padding: var(--polaroid-inset, var(--inset)) var(--polaroid-inset, var(--inset)) var(--polaroid-chin, var(--chin));
      background: var(--color-bg-surface);
      border-radius: var(--radius-sm);
      box-shadow: var(--polaroid-shadow, 0 24px 48px rgb(40 40 40 / 0.2));
    }
    .photo {
      position: relative;
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      height: var(--polaroid-photo-height, var(--photo-h));
      overflow: clip;
      border-radius: calc(var(--radius-sm) / 2);
    }
    .photo img {
      object-fit: cover;
    }
    .photo span {
      font-size: 11px;
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 14px;
      text-transform: uppercase;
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
    figcaption {
      display: var(--polaroid-caption, block);
      color: var(--color-text-secondary);
      font-size: var(--text-caption);
      font-weight: var(--font-weight-medium);
      line-height: 16px;
    }
  `,
})
export class Polaroid {
  /** Texto del marcador de posición ("Foto · Primer día de cole"). */
  readonly label = input('');
  /** Pie de la polaroid; sin pie, solo queda el marco. */
  readonly caption = input('');
  readonly tone = input<PolaroidTone>('neutral');
  /** Ancho total de la polaroid, en px. */
  readonly width = input.required<number>();
  /** Alto de la foto, en px. */
  readonly photoHeight = input.required<number>();
  /** Margen del marco arriba y a los lados, en px. */
  readonly inset = input(12);
  /** Margen del marco abajo, donde va el pie, en px. */
  readonly chin = input(44);
  /** Foto real; sin ella se ve el marcador de posición. */
  readonly photo = input<ImageAsset>();
  /** La foto se ve nada más entrar y es de lo más grande de la pantalla: se carga con prioridad. */
  readonly priority = input(false);
}
