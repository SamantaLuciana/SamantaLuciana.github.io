import { Component, computed, input } from '@angular/core';

export type FileteadoTheme = 'pink' | 'teal' | 'orange' | 'dark';

/** Dibujo de fondo (images/fileteado-N.svg) y dónde se coloca dentro de la tarjeta, en px. */
export interface FileteadoPattern {
  src: string;
  left: number;
  top: number;
  /** Lado del dibujo cuadrado. Por defecto 560 (fileteado-1/2/3); fileteado-4 mide 1080. */
  size?: number;
}

/**
 * Tarjeta · Fileteado (spec 015; en Paper, «Sistema · Componentes» → 05). Fondo de color de
 * marca con el fileteado porteño encima, en soft-light. La usan «Ingredientes» de la Home y el
 * Resumen, los Resultados y «Detalle técnico» del case study.
 *
 * Pone el color, el dibujo, las esquinas, el relleno y el título. El resto lo proyecta cada
 * sección, que también decide el hueco entre piezas (gap) y el alto.
 *
 * Uso:
 *   <app-fileteado-card theme="pink" [pattern]="{ src: 'images/fileteado-1.svg', left: -8, top: -96 }"
 *     heading="Frontend">
 *     <ul>…</ul>
 *   </app-fileteado-card>
 */
@Component({
  selector: 'app-fileteado-card',
  host: { '[class]': "'theme-' + theme()" },
  template: `
    <img
      class="pattern"
      [src]="pattern().src"
      alt=""
      [width]="size()"
      [height]="size()"
      [style.left.px]="pattern().left"
      [style.top.px]="pattern().top"
      [style.width]="width()"
    />
    @if (label(); as text) {
      <p class="card-label">{{ text }}</p>
    }
    @if (heading(); as text) {
      <h3 class="card-heading">{{ text }}</h3>
    }
    <ng-content />
  `,
  styles: `
    /* El relleno se puede cambiar con --fileteado-card-padding (la Home en móvil, como en Paper). */
    :host {
      position: relative;
      isolation: isolate;
      display: flex;
      flex-direction: column;
      overflow: clip;
      padding: var(--fileteado-card-padding, var(--spacing-10));
      border-radius: var(--radius-lg);
      color: var(--color-text-primary);
    }
    :host(.theme-pink) {
      background: var(--color-brand-primary);
    }
    :host(.theme-teal) {
      background: var(--color-brand-secondary);
    }
    :host(.theme-orange) {
      background: var(--color-brand-tertiary);
    }
    :host(.theme-dark) {
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    /* Detrás del contenido (z-index en la capa aislada de la tarjeta). */
    .pattern {
      position: absolute;
      z-index: -1;
      height: auto;
      aspect-ratio: 1;
      max-width: none;
      mix-blend-mode: soft-light;
      opacity: 0.2;
      pointer-events: none;
    }
    /* Sobre fondo oscuro el dibujo se invierte para que se vea claro (Paper, «La solución»). */
    :host(.theme-dark) .pattern {
      filter: invert(100%);
    }
    .card-label,
    .card-heading {
      margin: 0;
    }
    .card-label {
      font-size: var(--text-caption);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: var(--leading-snug);
      text-transform: uppercase;
    }
    .card-heading {
      color: var(--color-text-on-brand);
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    :host(.theme-dark) .card-heading {
      color: var(--color-text-inverse);
    }

    @media (max-width: 767px) {
      :host {
        padding: var(--fileteado-card-padding, 28px);
      }
    }
  `,
})
export class FileteadoCard {
  readonly theme = input.required<FileteadoTheme>();
  readonly pattern = input.required<FileteadoPattern>();
  /** Título de la tarjeta (h3, 40px). */
  readonly heading = input<string>();
  /** Etiqueta pequeña en mayúsculas, encima del título o del contenido. */
  readonly label = input<string>();

  protected readonly size = computed(() => this.pattern().size ?? 560);
  /** Crece lo justo para cubrir la tarjeta aunque mida más que el dibujo (si no, quedaba una
      franja lisa a la derecha en anchos intermedios). */
  protected readonly width = computed(() => {
    const { left } = this.pattern();
    return `max(${this.size()}px, calc(100% + ${Math.max(0, -left) + 12}px))`;
  });
}
