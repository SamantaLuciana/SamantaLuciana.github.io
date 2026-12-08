import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../../data/models';

/** Tarjeta que lleva al proyecto siguiente. Funciona aunque ese proyecto aún no tenga contenido. */
@Component({
  selector: 'app-case-next',
  imports: [NgOptimizedImage, RouterLink],
  template: `
    <section>
      <div class="stage">
        <a
          class="card"
          [routerLink]="['/proyectos', next().slug]"
          [attr.aria-label]="'Siguiente proyecto: ' + next().name"
        >
          <div class="top">
            <span class="eyebrow">Siguiente proyecto</span>
            <ul class="tags" role="list">
              @for (tag of next().tags; track tag) {
                <li>{{ tag }}</li>
              }
            </ul>
          </div>
          <div class="bottom">
            <span class="name">{{ next().name }}</span>
            <span class="go" aria-hidden="true">
              <svg width="36" height="36" viewBox="0 0 20 20">
                <path
                  d="M4 10h12M11 5l5 5-5 5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          </div>
          <img
            class="sticker"
            [ngSrc]="next().sticker.src"
            alt=""
            [width]="next().sticker.width"
            [height]="next().sticker.height"
            [style.--sticker-width]="stickerWidth() + 'px'"
          />
          <!-- Móvil: sticker sin giro incluido en la imagen. Oculto y diferido, no se descarga en escritorio. -->
          <img
            class="sticker-mobile"
            [ngSrc]="next().mobileSticker.src"
            alt=""
            [width]="next().mobileSticker.width"
            [height]="next().mobileSticker.height"
          />
        </a>
      </div>
    </section>
  `,
  styles: `
    .stage {
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-10) var(--spacing-gutter) var(--spacing-section);
    }
    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--spacing-8);
      min-height: 520px;
      overflow: clip;
      padding: var(--spacing-14);
      border-radius: 40px;
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
      text-decoration: none;
    }
    .top,
    .bottom {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--spacing-6);
    }
    .bottom {
      align-items: flex-end;
    }
    .eyebrow {
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: var(--leading-snug);
      text-transform: uppercase;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .tags li {
      padding: 6px 14px;
      border: 1px solid var(--color-text-inverse);
      border-radius: var(--radius-full);
      font-size: var(--text-label);
      line-height: var(--leading-snug);
    }
    .name {
      color: var(--color-text-accent-inverse);
      font-size: clamp(var(--text-heading-xl), 15.3vw, var(--text-display-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .go {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 96px;
      height: 96px;
      border-radius: var(--radius-full);
      background: var(--color-brand-primary);
      color: var(--color-text-primary);
      transition: transform 200ms ease;
    }
    .card:hover .go {
      transform: translateX(6px);
    }
    .sticker {
      position: absolute;
      top: 80px;
      right: 271px;
      width: var(--sticker-width);
      height: auto;
    }

    @media (prefers-reduced-motion: reduce) {
      .card:hover .go {
        transform: none;
      }
    }
    @media (max-width: 900px) {
      .card {
        min-height: 420px;
        padding: var(--spacing-8);
      }
      .top {
        flex-direction: column;
        align-items: flex-start;
      }
      .go {
        width: 64px;
        height: 64px;
      }
      .sticker {
        top: 96px;
        right: var(--spacing-6);
        width: 140px;
      }
    }
    .sticker-mobile {
      display: none;
    }

    /* Móvil (Paper, «Case study · Móvil» · Siguiente proyecto). */
    @media (max-width: 767px) {
      .stage {
        padding: 0 var(--spacing-gutter) var(--spacing-16);
      }
      .card {
        gap: var(--spacing-10);
        min-height: 0;
        padding: 28px;
        border-radius: var(--radius-lg);
      }
      .top {
        gap: 14px;
      }
      .name {
        font-size: var(--text-heading-lg);
      }
      .go {
        width: 56px;
        height: 56px;
      }
      .go svg {
        width: 20px;
        height: 20px;
      }
      .sticker {
        display: none;
      }
      /* En 236 de la tarjeta de 342px, recortado por arriba como en Paper. Va 20px más arriba que en
         el diseño (−56 y no −36): las etiquetas reales son más largas que las de Pampa y las tapaba. */
      .sticker-mobile {
        position: absolute;
        top: -56px;
        left: calc(100% - 106px);
        display: block;
        width: 120px;
        height: 120px;
        rotate: 8deg;
        transform-origin: 0 0;
        object-fit: contain;
      }
    }
  `,
})
export class CaseNext {
  readonly next = input.required<Project>();

  /** El sticker se muestra 1,5 veces más grande que en la tarjeta de la Home. */
  protected readonly stickerWidth = computed(() => this.next().sticker.displayWidth * 1.5);
}
