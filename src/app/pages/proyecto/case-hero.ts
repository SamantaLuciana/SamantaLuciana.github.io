import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { CaseStudy, Project } from '../../data/models';
import { PROJECTS } from '../../data/projects';
import { ScrollService } from '../../services/scroll';

@Component({
  selector: 'app-case-hero',
  imports: [NgOptimizedImage],
  template: `
    <section>
      <div class="stage">
        <div class="copy">
          <div class="title-row">
            <!-- Solo en el diseño móvil: vuelve a la lista de proyectos de la Home. -->
            <a class="back" href="/" (click)="goToProjects($event)">← Proyectos · {{ number() }}</a>
            <h1 [class.long-name]="project().name.length > 7">{{ project().name }}</h1>
            <p class="lead">{{ study().tagline }}</p>
          </div>
          <dl class="facts">
            @for (fact of study().facts; track fact.label) {
              <div>
                <dt>{{ fact.label }}</dt>
                <dd>{{ fact.value }}</dd>
              </div>
            }
          </dl>
        </div>

        <div class="visual">
          <div class="shot">
            <img
              [ngSrc]="study().hero.image.src"
              [alt]="study().hero.image.alt"
              [width]="study().hero.image.width"
              [height]="study().hero.image.height"
              priority
            />
          </div>
          <img
            class="sticker"
            [ngSrc]="study().hero.sticker.src"
            alt=""
            [width]="study().hero.sticker.width"
            [height]="study().hero.sticker.height"
            [style.--sticker-top]="study().hero.sticker.top + 'px'"
            [style.--sticker-right]="study().hero.sticker.right + 'px'"
            [style.--sticker-width]="study().hero.sticker.displayWidth + 'px'"
          />
          <!-- Móvil: sticker sin giro incluido en la imagen. Oculto y diferido, no se descarga en escritorio. -->
          <img
            class="sticker-mobile"
            [ngSrc]="project().mobileSticker.src"
            alt=""
            [width]="project().mobileSticker.width"
            [height]="project().mobileSticker.height"
          />
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: 0 0 var(--radius-xl) var(--radius-xl);
      background: var(--theme-bg);
    }
    .stage {
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      /* El hueco de arriba deja sitio al menú, que flota sobre el hero. */
      padding: clamp(180px, 22vw, 319px) var(--spacing-gutter) 70px;
    }
    .copy {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-16);
    }
    .title-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    h1 {
      margin: 0;
      color: var(--theme-title);
      font-size: clamp(var(--text-heading-xl), 15.3vw, var(--text-display-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .lead {
      flex-shrink: 0;
      width: 440px;
      margin: 0;
      padding-bottom: var(--spacing-4);
      color: var(--theme-title);
      font-size: var(--text-lead);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-body);
      line-height: var(--leading-snug);
    }
    .facts {
      display: flex;
      gap: var(--spacing-6);
      margin: 0;
      padding-top: 28px;
      border-top: 2px solid var(--theme-rule);
    }
    .facts div {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--spacing-2);
    }
    dt,
    dd {
      margin: 0;
      color: var(--theme-title);
      line-height: var(--leading-snug);
    }
    dt {
      font-size: var(--text-caption);
      letter-spacing: var(--tracking-caps);
      text-transform: uppercase;
    }
    dd {
      font-size: var(--text-body-lg);
      font-weight: var(--font-weight-medium);
    }
    .visual {
      position: relative;
      width: min(1160px, 100%);
      margin: clamp(64px, 9vw, 132px) auto 0;
    }
    /* Paper dice 28px; Sami pidió el mismo radio en todas las imágenes de proyecto (09/12/2026). */
    .shot {
      overflow: clip;
      border-radius: var(--radius-md);
      background: var(--color-bg-surface);
      box-shadow: 0 40px 80px var(--theme-shadow);
    }
    .shot img {
      display: block;
      width: 100%;
      height: auto;
    }
    .sticker {
      position: absolute;
      top: var(--sticker-top);
      right: var(--sticker-right);
      width: var(--sticker-width);
      height: auto;
    }

    @media (max-width: 900px) {
      .title-row {
        flex-direction: column;
        align-items: flex-start;
      }
      .lead {
        width: 100%;
        max-width: 440px;
        padding-bottom: 0;
      }
      .facts {
        flex-wrap: wrap;
      }
      .facts div {
        flex: 1 1 40%;
      }
      .sticker {
        top: -56px;
        right: 0;
        width: 120px;
      }
    }
    .back,
    .sticker-mobile {
      display: none;
    }

    /* Móvil (Paper, «Case study · Móvil» · Hero). La captura sangra por la derecha. */
    @media (max-width: 767px) {
      .stage {
        padding: 110px 0 var(--spacing-12) var(--spacing-gutter);
      }
      .copy {
        gap: var(--spacing-8);
        padding-right: var(--spacing-gutter);
      }
      .title-row {
        gap: var(--spacing-6);
      }
      .back {
        position: relative;
        display: block;
        color: var(--theme-text);
        font-size: var(--text-label);
        font-weight: var(--font-weight-medium);
        letter-spacing: var(--tracking-caps);
        line-height: 18px;
        text-decoration: none;
        text-transform: uppercase;
      }
      /* Área táctil de 44px sin cambiar el dibujo. */
      .back::after {
        content: '';
        position: absolute;
        inset: -13px 0;
      }
      h1 {
        font-size: var(--text-heading-xl);
      }
      /* Nota «Adaptación móvil»: heading-xl es para nombres cortos; los largos usan heading-lg. */
      h1.long-name {
        font-size: var(--text-heading-lg);
      }
      .lead {
        max-width: none;
        color: var(--theme-text);
        font-size: var(--text-body-lg);
      }
      .facts {
        display: grid;
        grid-template-columns: 171fr 147fr;
        gap: 20px var(--spacing-6);
        padding-top: 20px;
      }
      .facts div {
        gap: 6px;
      }
      dt,
      dd {
        color: var(--theme-text);
      }
      dt {
        line-height: 16px;
      }
      dd {
        font-size: var(--text-body-sm);
      }
      .visual {
        width: 100%;
        margin-top: var(--spacing-8);
      }
      /* La captura a tamaño real (1160px), recortada a 320px de alto. */
      .shot {
        height: 320px;
        border-radius: var(--radius-md) 0 0 var(--radius-md);
        box-shadow: none;
      }
      .shot img {
        width: 1160px;
        max-width: none;
      }
      .sticker {
        display: none;
      }
      /* En 276/520 del artboard: 53px por encima de la captura, medido desde la derecha. */
      .sticker-mobile {
        position: absolute;
        top: -53px;
        left: calc(100% - 114px);
        display: block;
        width: 110px;
        height: 115px;
        rotate: 14deg;
        transform-origin: 0 0;
        object-fit: contain;
      }
    }
  `,
})
export class CaseHero {
  private readonly scroll = inject(ScrollService);

  readonly project = input.required<Project>();
  readonly study = input.required<CaseStudy>();

  /** Número del proyecto en la lista de la Home: 001, 002… */
  protected readonly number = computed(() =>
    String(PROJECTS.findIndex((p) => p.slug === this.project().slug) + 1).padStart(3, '0'),
  );

  protected goToProjects(event: Event): void {
    event.preventDefault();
    this.scroll.toHomeSection('proyectos');
  }
}
