import { DOCUMENT } from '@angular/common';
import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';

import { ImageAsset } from '../data/models';
import { Bubble } from './bubble';

/**
 * Visor de imágenes ampliadas (lightbox) sobre la página. Spec 011.
 *
 * Usa el elemento nativo `<dialog>` abierto con `showModal()`: el navegador da el foco atrapado,
 * `Esc` para cerrar y la capa superior con su fondo (`::backdrop`).
 *
 * Uso:
 *   <app-image-viewer #viewer [images]="imagenes" (closed)="..." />
 *   viewer.open(indice)
 */
@Component({
  selector: 'app-image-viewer',
  imports: [Bubble],
  template: `
    <dialog
      #dialog
      class="viewer"
      aria-label="Captura ampliada"
      (close)="onClose()"
      (click)="onDialogClick($event)"
      (keydown.arrowRight)="step(1, $event)"
      (keydown.arrowLeft)="step(-1, $event)"
    >
      @if (current(); as image) {
        <figure class="figure">
          <img class="image" [src]="image.src" [alt]="image.alt" [width]="image.width * 2" [height]="image.height * 2" />
          <figcaption class="caption">{{ image.alt }}</figcaption>
        </figure>
      }

      <div class="bar">
        @if (images().length > 1) {
          <p class="counter" aria-live="polite">{{ index() + 1 }} / {{ images().length }}</p>
          <div class="nav">
            <button type="button" appBubble aria-label="Captura anterior" (click)="step(-1)">
              <span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>
              <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M16 10H4M9 5l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <button type="button" appBubble aria-label="Captura siguiente" (click)="step(1)">
              <span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>
              <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        }
        <button type="button" class="close" appBubble (click)="close()">
          <span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>
          Cerrar
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </dialog>
  `,
  styles: `
    .viewer {
      box-sizing: border-box;
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: var(--spacing-6) var(--spacing-gutter);
      border: 0;
      background: transparent;
      color: var(--color-text-inverse);
    }
    .viewer[open] {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-4);
    }
    .viewer::backdrop {
      background: rgb(20 20 20 / 0.88);
    }
    .figure {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--spacing-3);
      min-height: 0;
      margin: 0;
    }
    /* Al máximo que quepa (90 % del ancho; el alto deja sitio al pie y a los botones), sin pasar de su tamaño real. */
    .image {
      display: block;
      width: auto;
      height: auto;
      max-width: min(90vw, 1688px);
      max-height: calc(100dvh - 190px);
      border-radius: var(--radius-md);
      box-shadow: 0 24px 60px rgb(0 0 0 / 0.45);
      background: var(--color-neutral-0);
    }
    .caption {
      max-width: 70ch;
      font-size: var(--text-body-sm);
      line-height: var(--leading-snug);
      text-align: center;
      color: var(--color-text-inverse-secondary);
    }
    .bar {
      display: flex;
      align-items: center;
      gap: var(--spacing-6);
    }
    .counter {
      margin: 0;
      font-size: var(--text-label);
      font-variant-numeric: tabular-nums;
      letter-spacing: var(--tracking-caps);
    }
    .nav {
      display: flex;
      gap: var(--spacing-2);
    }
    button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-2);
      height: 56px;
      min-width: 56px;
      padding: 0 var(--spacing-4);
      border: 0;
      border-radius: var(--radius-full);
      background: var(--color-neutral-50);
      color: var(--color-text-primary);
      font: inherit;
      font-size: var(--text-body-sm);
      cursor: pointer;
      /* Burbuja común (styles.css; spec 014). Rosa y no oscura: el visor está sobre un fondo casi
         negro y una burbuja oscura borraría el botón. Antes el hover solo bajaba la opacidad. */
      --bubble: var(--color-brand-primary);
      position: relative;
      isolation: isolate;
    }
    button:focus-visible {
      outline: 3px solid var(--color-brand-primary);
      outline-offset: 3px;
    }
    .nav button {
      padding: 0;
    }

    /* Fundido breve al abrir, solo para quien no tiene el movimiento reducido. */
    @media (prefers-reduced-motion: no-preference) {
      .viewer[open],
      .viewer[open]::backdrop {
        animation: aparecer 180ms ease-out;
      }
      @keyframes aparecer {
        from {
          opacity: 0;
        }
      }
    }

    /* Móvil: pantalla completa; la imagen ocupa el ancho y se amplía pellizcando. */
    @media (max-width: 767px) {
      .viewer {
        padding: var(--spacing-4);
      }
      .viewer[open] {
        justify-content: space-between;
      }
      /* A pantalla completa, el texto de la página no debe asomar por detrás. */
      .viewer::backdrop {
        background: rgb(20 20 20 / 0.97);
      }
      .figure {
        flex: 1;
        justify-content: center;
      }
      .image {
        max-width: 100%;
        max-height: calc(100dvh - 220px);
        touch-action: pinch-zoom;
      }
      .bar {
        width: 100%;
        justify-content: space-between;
        gap: var(--spacing-3);
      }
      .close {
        order: -1;
      }
    }
  `,
})
export class ImageViewer {
  readonly images = input.required<readonly ImageAsset[]>();
  /** Se emite al cerrar, con el índice de la última imagen vista. */
  readonly closed = output<number>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly document = inject(DOCUMENT);

  protected readonly index = signal(0);
  protected readonly current = computed(() => this.images()[this.index()]);

  /** Elemento que tenía el foco al abrir: lo recupera al cerrar. */
  private opener: HTMLElement | null = null;

  open(index: number): void {
    this.index.set(index);
    this.opener = this.document.activeElement as HTMLElement | null;
    // La página de fondo no se desplaza mientras el visor está abierto.
    this.document.documentElement.style.overflow = 'hidden';
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected step(direction: 1 | -1, event?: Event): void {
    event?.preventDefault();
    const total = this.images().length;
    this.index.set((this.index() + direction + total) % total);
  }

  /** Un clic en el fondo oscuro (fuera de la imagen y de los botones) cierra el visor. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  /** Se ejecuta al cerrar por cualquier vía: botón, Esc o clic en el fondo. */
  protected onClose(): void {
    this.document.documentElement.style.overflow = '';
    this.opener?.focus({ preventScroll: true });
    this.opener = null;
    this.closed.emit(this.index());
  }
}
