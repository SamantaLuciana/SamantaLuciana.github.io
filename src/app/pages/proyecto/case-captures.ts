import { NgOptimizedImage } from '@angular/common';
import { Component, input, signal, viewChild } from '@angular/core';
import { Carousel, CarouselSlide } from '../../components/carousel';
import { ImageViewer } from '../../components/image-viewer';
import { CaseStudy } from '../../data/models';

@Component({
  selector: 'app-case-captures',
  imports: [NgOptimizedImage, Carousel, CarouselSlide, ImageViewer],
  template: `
    <section>
      <div class="stage">
        <header class="head">
          <h2>
            @for (line of captures().titleLines; track line) {
              <span>{{ line }}</span>
            }
          </h2>
          <p>{{ captures().intro }}</p>
        </header>

        <!-- Spec 011: el clic se escucha en el carrusel (delegación) para que funcione también
             sobre las copias del bucle, que no llevan los escuchadores de Angular. -->
        <app-carousel label="Capturas de pantalla" autoplay loop [paused]="viewerOpen()" (click)="onCaptureClick($event)">
          @for (image of captures().images; track image.src; let i = $index) {
            <figure appCarouselSlide>
              <button type="button" class="zoom" [attr.data-capture]="i" [attr.aria-label]="'Ampliar captura: ' + image.alt">
                <img [ngSrc]="image.src" alt="" [width]="image.width" [height]="image.height" />
                <span class="zoom-hint" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20">
                    <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
                    <path d="M12.5 12.5L17 17M8.5 6v5M6 8.5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                  </svg>
                </span>
              </button>
            </figure>
          }
        </app-carousel>

        <app-image-viewer [images]="captures().images" (closed)="onViewerClosed($event)" />

        @for (block of captures().blocks; track $index) {
          @if (block.kind === 'text') {
            <article class="text" [class.text--end]="block.align === 'end'">
              <h2>{{ block.title }}</h2>
              <div class="paragraphs">
                @for (paragraph of block.paragraphs; track $index) {
                  <p [class.lead]="$first">{{ paragraph }}</p>
                }
              </div>
            </article>
          } @else if (block.src) {
            <figure class="video">
              <video
                controls
                preload="none"
                [src]="block.src"
                [attr.poster]="block.poster ?? null"
                [attr.aria-label]="block.label"
              ></video>
            </figure>
          } @else {
            <figure class="video video--soon">
              <button type="button" class="play" disabled [attr.aria-label]="block.label + ': próximamente'">
                <svg width="36" height="36" viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    d="M4 10h12M11 5l5 5-5 5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <figcaption>Próximamente</figcaption>
            </figure>
          }
        }
      </div>
    </section>
  `,
  styles: `
    .stage {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-grid-gap);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: 0 var(--spacing-gutter) var(--spacing-section-lg);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    h2 span {
      display: block;
    }
    .head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
      padding-bottom: var(--spacing-10);
    }
    .head p {
      flex-shrink: 0;
      width: 360px;
      margin: 0;
      font-size: var(--text-body);
      line-height: var(--leading-snug);
    }
    /* Cada captura mide 844px y la siguiente asoma por la derecha, invitando a deslizar. */
    app-carousel {
      --carousel-slide-width: min(844px, 86%);
    }
    figure {
      margin: 0;
    }
    /* Esquinas redondeadas de 20px (lo pidió Sami, 09/12/2026: primero 32px, «un poco menos»). Se redondea
       la imagen y no se recorta la figura, para no cortar el anillo del foco. En móvil la figura
       recorta (D13) con el mismo radio. */
    .zoom,
    .zoom img {
      border-radius: var(--radius-md);
    }
    figure img {
      display: block;
      width: 100%;
      height: auto;
    }
    /* Spec 011: cada captura es un botón que la amplía. */
    .zoom {
      position: relative;
      display: block;
      width: 100%;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      cursor: zoom-in;
    }
    .zoom:focus-visible {
      outline: 3px solid var(--color-brand-primary);
      outline-offset: 4px;
    }
    .zoom-hint {
      position: absolute;
      top: var(--spacing-4);
      right: var(--spacing-4);
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-full);
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
      opacity: 0;
      transition: opacity 150ms ease;
    }
    .zoom:hover .zoom-hint,
    .zoom:focus-visible .zoom-hint {
      opacity: 1;
    }
    @media (prefers-reduced-motion: reduce) {
      .zoom-hint {
        transition: none;
      }
    }
    .text {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 56px;
      padding-block: var(--spacing-10);
    }
    .text--end {
      align-items: flex-end;
    }
    .paragraphs {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
      width: 100%;
    }
    .text--end .paragraphs {
      align-items: flex-end;
    }
    /* Alineado a la derecha, todos los párrafos van en la columna de la entradilla, con su mismo
       ancho (pedido de Sami, 09/12/2026): si no, los siguientes ocupaban todo el ancho. */
    .text--end .paragraphs p {
      max-width: 664px;
    }
    .paragraphs p {
      width: 100%;
      margin: 0;
      font-size: var(--text-body);
      line-height: var(--leading-snug);
    }
    .paragraphs .lead {
      max-width: 664px;
    }
    .video {
      margin: 0;
      height: clamp(320px, 55vw, 800px);
      overflow: clip;
      /* El mismo radio que el resto de imágenes de proyecto (Sami, 09/12/2026). */
      border-radius: var(--radius-md);
      background: var(--color-bg-inverse);
    }
    video {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .video--soon {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-6);
    }
    /* Botón apagado: se ve pero no se puede pulsar. */
    .play {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 96px;
      height: 96px;
      border: 0;
      border-radius: var(--radius-full);
      background: var(--color-brand-primary);
      color: var(--color-text-primary);
      opacity: 0.7;
      cursor: not-allowed;
    }
    figcaption {
      color: var(--color-text-inverse-secondary);
      font-size: var(--text-caption);
      letter-spacing: var(--tracking-caps);
      text-transform: uppercase;
    }

    @media (max-width: 900px) {
      .head {
        flex-direction: column;
        align-items: flex-start;
      }
      .head p {
        width: 100%;
        max-width: 360px;
      }
      .text--end,
      .text--end .paragraphs {
        align-items: flex-start;
      }
    }

    /* Móvil (Paper, «Case study · Móvil» · Capturas). Solo hay margen a la izquierda:
       el carrusel sangra por la derecha y los textos llevan su propio margen derecho. */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-6);
        padding: var(--spacing-8) 0 var(--spacing-16) var(--spacing-gutter);
      }
      h2 {
        font-size: var(--text-heading-sm);
        letter-spacing: var(--tracking-heading);
        line-height: var(--leading-heading);
      }
      .head {
        gap: var(--spacing-4);
        padding: 0 var(--spacing-gutter) 0 0;
      }
      .head p {
        max-width: none;
        color: var(--color-text-secondary);
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      app-carousel {
        --carousel-slide-width: 300px;
        --carousel-gap: 12px;
      }
      /* D13 (opción B): la imagen a tamaño real, recortada a 300 × 260. */
      app-carousel figure {
        /* Sin esto, la imagen de 844px impediría que la diapositiva encoja a 300px. */
        min-width: 0;
        height: 260px;
        overflow: clip;
        border-radius: var(--radius-md);
      }
      app-carousel figure img {
        width: 844px;
        max-width: none;
      }
      /* En móvil no hay hover: la lupa se ve siempre, más pequeña. */
      .zoom {
        height: 100%;
        border-radius: var(--radius-md);
      }
      .zoom-hint {
        top: var(--spacing-3);
        right: var(--spacing-3);
        width: 36px;
        height: 36px;
        opacity: 0.9;
      }
      .text {
        gap: var(--spacing-4);
        padding: var(--spacing-8) var(--spacing-gutter) 0 0;
      }
      .paragraphs {
        gap: var(--spacing-4);
      }
      .paragraphs p {
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      .paragraphs .lead {
        max-width: none;
      }
      .video {
        width: calc(100% - var(--spacing-gutter));
        height: 220px;
        border-radius: var(--radius-md);
      }
      .play {
        width: 64px;
        height: 64px;
      }
      .play svg {
        width: 22px;
        height: 22px;
      }
    }
  `,
})
export class CaseCaptures {
  readonly captures = input.required<CaseStudy['captures']>();

  private readonly carousel = viewChild.required(Carousel);
  private readonly viewer = viewChild.required(ImageViewer);

  /** Mientras el visor está abierto, el carrusel no avanza solo (spec 011, R6). */
  protected readonly viewerOpen = signal(false);

  /** Clic (o Enter/Espacio) en una captura, original o copia del bucle: abre el visor en su posición. */
  protected onCaptureClick(event: MouseEvent): void {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-capture]');
    if (!button) return;
    this.viewerOpen.set(true);
    this.viewer().open(Number(button.dataset['capture']));
  }

  /** Al cerrar, el carrusel queda en la última captura vista. */
  protected onViewerClosed(index: number): void {
    this.viewerOpen.set(false);
    this.carousel().show(index);
  }
}
