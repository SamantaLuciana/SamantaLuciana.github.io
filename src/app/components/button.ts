import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, booleanAttribute, Component, computed, inject, input, isDevMode } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScrollService } from '../services/scroll';
import { Bubble } from './bubble';

/**
 * Variantes con los nombres de Paper («Sistema · Componentes»): button-cta / light|dark y
 * button-contact / outline|primary. El tamaño va con el componente: CTA 18/28, contacto 16/26.
 */
export type ButtonVariant = 'cta-light' | 'cta-dark' | 'contact-outline' | 'contact-primary';

@Component({
  selector: 'app-button',
  imports: [RouterLink, NgTemplateOutlet, Bubble],
  template: `
    <!-- Paper, «Sistema · Componentes» → «Estados · hover y pressed». La burbuja va detrás del
         texto; la flecha son dos copias: una sale por la derecha y la otra entra por la izquierda. -->
    <ng-template #content>
      <span class="btn__clip" aria-hidden="true"><span class="btn__bubble"></span></span>
      <span class="btn__label"><ng-content /></span>
      @if (arrow()) {
        <span class="btn__icon" aria-hidden="true">
          @for (copy of arrowCopies; track copy) {
            <svg [class]="'btn__arrow btn__arrow--' + copy" width="18" height="18" viewBox="0 0 20 20">
              <path
                d="M4 10h12M11 5l5 5-5 5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          }
        </span>
      }
    </ng-template>

    @if (disabled()) {
      <span [class]="classes() + ' btn--disabled'" role="link" aria-disabled="true">
        <ng-container [ngTemplateOutlet]="content" />
      </span>
    } @else if (section(); as id) {
      <!-- Baja a una sección de la Home sin dejar #sección en la dirección. -->
      <a appBubble [class]="classes()" [href]="href()" (click)="goToSection(id, $event)">
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else if (isInternal()) {
      <a appBubble [class]="classes()" [routerLink]="href()">
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else {
      <a
        appBubble
        [class]="classes()"
        [href]="href()"
        [attr.target]="isWeb() ? '_blank' : null"
        [attr.rel]="isWeb() ? 'noopener noreferrer' : null"
        [attr.download]="download() ? '' : null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    }
  `,
  styles: `
    :host {
      display: inline-block;
    }
    /* Cada variante solo cambia variables (matriz de estados de Paper). */
    .btn {
      position: relative;
      isolation: isolate;
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-3);
      overflow: hidden;
      border: 1px solid var(--border, transparent);
      border-radius: var(--radius-full);
      background: var(--bg);
      /* El fondo no pasa bajo el borde transparente: si no, quedaría un aro de 1px sin cubrir por la burbuja (CA2). */
      background-clip: padding-box;
      color: var(--fg);
      font-size: var(--text-body-sm);
      font-weight: var(--font-weight-medium);
      line-height: var(--leading-snug);
      letter-spacing: var(--tracking-normal);
      text-decoration: none;
      transition:
        scale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
        color 0.25s 0.05s,
        border-color 0.25s 0.05s;
    }
    /* button-cta: 18/28. button-contact: 16/26. */
    .btn--cta {
      padding: 18px 28px;
    }
    .btn--contact {
      padding: var(--spacing-4) 26px;
    }
    .btn--cta-dark {
      --bg: var(--color-bg-inverse);
      --fg: var(--color-text-inverse);
      --bubble: var(--color-brand-primary);
      --fg-hover: var(--color-text-primary);
      --ring: var(--color-text-primary);
    }
    /* Sobre fondo oscuro (tarjeta de Recetario), styles.css cambia la burbuja a rosa (D14). */
    .btn--cta-light {
      --bg: var(--color-bg-surface);
      --fg: var(--color-text-primary);
      --bubble: var(--light-bubble, var(--color-bg-inverse));
      --fg-hover: var(--light-fg-hover, var(--color-text-inverse));
      --ring: var(--light-ring, var(--color-text-primary));
    }
    .btn--contact-primary {
      --bg: var(--color-brand-primary);
      --fg: var(--color-text-primary);
      --bubble: var(--color-bg-canvas);
      --fg-hover: var(--color-text-primary);
      --ring: var(--color-text-inverse);
    }
    .btn--contact-outline {
      --bg: transparent;
      --fg: var(--color-text-inverse);
      --border: color-mix(in srgb, var(--color-text-inverse) 33%, transparent);
      --border-hover: var(--color-text-inverse);
      --bubble: var(--color-text-inverse);
      --fg-hover: var(--color-text-primary);
      --ring: var(--color-text-inverse);
      font-weight: var(--font-weight-regular);
    }
    .btn__label {
      white-space: nowrap;
    }
    /* Burbuja. Primero era un círculo enorme (el doble de la diagonal) que se escalaba desde el
       cursor; mientras se animaba, el navegador lo pintaba en una capa aparte y a veces dejaba
       restos fuera del botón. Ahora es una capa del tamaño exacto del botón y lo que crece es su
       recorte circular (clip-path), centrado en --x/--y (directiva Bubble): se ve igual y no
       existe nada fuera del botón. La pieza exterior le da la forma de cápsula sin recortar el
       anillo del foco, que se dibuja por fuera del botón. */
    .btn__clip {
      position: absolute;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      border-radius: inherit;
      pointer-events: none;
    }
    .btn__bubble {
      position: absolute;
      inset: 0;
      background: var(--bubble);
      clip-path: circle(0 at var(--x, 50%) var(--y, 50%));
      transition: clip-path 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .btn__icon {
      position: relative;
      flex-shrink: 0;
      width: 18px;
      height: 18px;
      overflow: hidden;
      transition: translate 0.1s ease-out;
    }
    .btn__arrow {
      position: absolute;
      inset: 0;
      transition: translate 0.35s cubic-bezier(0.65, 0, 0.35, 1);
    }
    .btn__arrow--in {
      translate: -120% 0;
      transition-delay: 0.06s;
    }

    /* Hover solo con ratón: en táctil se quedaría pegado (R7). */
    @media (hover: hover) {
      a.btn:hover .btn__bubble {
        clip-path: circle(calc(var(--d, 600px) / 2) at var(--x, 50%) var(--y, 50%));
        transition-duration: 0.5s;
      }
      a.btn:hover {
        border-color: var(--border-hover, var(--border, transparent));
        color: var(--fg-hover);
      }
      a.btn:hover .btn__arrow--out {
        translate: 120% 0;
      }
      a.btn:hover .btn__arrow--in {
        translate: 0 0;
      }
    }
    /* Teclado: el mismo estado que el hover, con la burbuja desde el centro, y un anillo (R6). */
    a.btn:focus-visible {
      border-color: var(--border-hover, var(--border, transparent));
      color: var(--fg-hover);
      outline: 2px solid var(--ring);
      outline-offset: 3px;
    }
    a.btn:focus-visible .btn__bubble {
      clip-path: circle(calc(var(--d, 600px) / 2) at var(--x, 50%) var(--y, 50%));
      transition-duration: 0.5s;
    }
    a.btn:focus-visible .btn__arrow--out {
      translate: 120% 0;
    }
    a.btn:focus-visible .btn__arrow--in {
      translate: 0 0;
    }
    /* Pressed: se encoge en 100 ms y, al soltar, rebota a 1 en 300 ms; la flecha se adelanta. */
    a.btn:active {
      scale: 0.96;
      transition:
        scale 0.1s ease-out,
        color 0.25s 0.05s,
        border-color 0.25s 0.05s;
    }
    a.btn:active .btn__icon {
      translate: 3px 0;
    }
    /* Apagado («Próximamente»): sin burbuja, sin flecha que se mueva y sin pressed (R9). */
    .btn--disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    .btn--disabled .btn__bubble {
      display: none;
    }

    /* Movimiento reducido: el fondo pasa al color de la burbuja con un fundido, sin círculo que
       crezca ni flecha que se mueva. El pressed se mantiene (R8). */
    @media (prefers-reduced-motion: reduce) {
      .btn__bubble,
      a.btn:hover .btn__bubble,
      a.btn:focus-visible .btn__bubble {
        clip-path: none;
        opacity: 0;
        transition: opacity 0.15s;
      }
      a.btn:hover .btn__bubble,
      a.btn:focus-visible .btn__bubble {
        opacity: 1;
      }
      .btn__arrow,
      a.btn:hover .btn__arrow--out,
      a.btn:focus-visible .btn__arrow--out {
        translate: none;
        transition: none;
      }
      .btn__arrow--in,
      a.btn:hover .btn__arrow--in,
      a.btn:focus-visible .btn__arrow--in {
        display: none;
      }
    }
  `,
})
export class Button {
  /** Ruta interna ('/sobre-mi') o URL externa (https, mailto, archivo). Solo falta si está apagado. */
  readonly href = input<string>('');
  readonly variant = input<ButtonVariant>('cta-dark');
  readonly arrow = input(false, { transform: booleanAttribute });
  readonly download = input(false, { transform: booleanAttribute });
  /** Se muestra como botón apagado y sin enlace (por ejemplo "Próximamente"). */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Id de una sección de la Home a la que bajar (con `href="/"`). */
  readonly section = input<string>();

  private readonly scroll = inject(ScrollService);

  constructor() {
    if (isDevMode()) {
      afterNextRender(() => {
        if (!this.href() && !this.disabled()) console.warn('app-button: falta href (solo puede faltar si está apagado).');
      });
    }
  }

  /** Las dos copias de la flecha: la que sale y la que entra. */
  protected readonly arrowCopies = ['out', 'in'] as const;

  protected goToSection(id: string, event: Event): void {
    event.preventDefault();
    this.scroll.toHomeSection(id);
  }

  protected readonly isInternal = computed(() => this.href().startsWith('/') && !this.download());
  protected readonly isWeb = computed(() => this.href().startsWith('http'));
  /** btn--cta o btn--contact (tamaño) y la variante. */
  protected readonly classes = computed(() => `btn btn--${this.variant().split('-')[0]} btn--${this.variant()}`);
}
