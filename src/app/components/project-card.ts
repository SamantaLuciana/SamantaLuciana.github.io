import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Project } from '../data/models';
import { Button } from './button';

@Component({
  selector: 'app-project-card',
  imports: [NgOptimizedImage, Button],
  template: `
    <article [class]="'card theme-' + project().theme" [class.long-name]="project().name.length > 7">
      <div class="stage">
        <div class="info">
          <div class="head">
            <h3>{{ project().name }}</h3>
            <ul class="tags" role="list">
              @for (tag of project().tags; track tag) {
                <li>{{ tag }}</li>
              }
            </ul>
          </div>
          <div class="foot">
            <p>{{ project().description }}</p>
            @if (project().caseStudy) {
              <app-button [href]="'/proyectos/' + project().slug" [variant]="buttonVariant()" arrow>
                Ver proyecto
              </app-button>
            } @else {
              <app-button [variant]="buttonVariant()" disabled>Próximamente</app-button>
            }
          </div>
        </div>

        <div class="visual">
          <img
            class="mockup"
            [ngSrc]="project().mockup.src"
            [alt]="project().mockup.alt"
            width="800"
            height="627"
          />
          <img
            class="sticker"
            [ngSrc]="project().sticker.src"
            alt=""
            [width]="project().sticker.width"
            [height]="project().sticker.height"
            [style.--sticker-top]="project().sticker.top + 'px'"
            [style.--sticker-right]="project().sticker.right + 'px'"
            [style.--sticker-width]="project().sticker.displayWidth + 'px'"
          />
          <!-- Móvil. Con carga diferida, una imagen oculta con display: none no se descarga.
               El sticker va junto a la imagen (no dentro del recorte) para colocarse respecto a ella. -->
          <div class="mobile-shot">
            <div class="frame">
              <img
                class="flat"
                [ngSrc]="project().mobileMockup.src"
                [alt]="project().mockup.alt"
                [width]="project().mobileMockup.width"
                [height]="project().mobileMockup.height"
              />
            </div>
            <img
              class="sticker-mobile"
              [ngSrc]="project().mobileSticker.src"
              alt=""
              [width]="project().mobileSticker.width"
              [height]="project().mobileSticker.height"
              [style.--sticker-rotate]="project().mobileSticker.rotate + 'deg'"
            />
          </div>
        </div>
      </div>
    </article>
  `,
  styles: `
    :host {
      /* Alto de la tarjeta. Bájalo para acercar el contenido; súbelo para separarlo. */
      --card-min: 940px;
      /* Parte inferior de la tarjeta que tapa la siguiente. Así las esquinas
         redondeadas de la siguiente dejan ver el color de esta, no el del fondo. */
      --card-overlap: var(--radius-xl);
      display: block;
      /* Efecto de cartas apiladas: la tarjeta se queda fija y la siguiente la tapa.
         Si la ventana es más baja que la tarjeta, se fija por su borde inferior
         para que el contenido se vea entero. */
      position: sticky;
      top: min(0px, calc(100svh - var(--card-min) - var(--card-overlap)));
    }
    /* Sube sobre la anterior. Es fijo: no depende del --card-overlap propio,
       que en la última tarjeta vale 0. */
    :host(:not(:first-child)) {
      margin-top: calc(var(--radius-xl) * -1);
    }
    /* La última no la tapa ninguna: sin relleno extra abajo. */
    :host(:last-child) {
      --card-overlap: 0px;
    }
    .card {
      overflow: clip;
      border-radius: var(--radius-xl) var(--radius-xl) 0 0;
      background: var(--theme-bg);
      /* Despega suavemente la tarjeta de la que cubre. */
      box-shadow: 0 -6px 24px rgb(0 0 0 / 0.08);
    }
    .stage {
      position: relative;
      display: flex;
      justify-content: space-between;
      gap: var(--spacing-12);
      min-height: calc(var(--card-min) + var(--card-overlap));
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-section) var(--spacing-gutter)
        calc(var(--spacing-gutter) + var(--card-overlap));
    }
    .info {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      justify-content: space-between;
      width: 460px;
    }
    .head {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    h3 {
      margin: 0;
      color: var(--theme-title);
      font-size: clamp(var(--text-heading-lg), 8.4vw, var(--text-display-sm));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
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
      border: 1px solid var(--theme-line);
      border-radius: var(--radius-full);
      color: var(--theme-line);
      font-size: var(--text-label);
      line-height: var(--leading-snug);
    }
    .foot {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 28px;
    }
    .foot p {
      margin: 0;
      color: var(--theme-text);
      font-size: var(--text-body-lg);
      line-height: var(--leading-snug);
    }
    .visual {
      position: relative;
      flex-shrink: 0;
      align-self: flex-end;
      width: 800px;
      /* El export incluye la rotación y la sombra: se compensa su caja ampliada. */
      margin: 0 -10px -13px 0;
    }
    /* Esquinas redondeadas de 20px (lo pidió Sami, 09/12/2026: primero 28px, «un poco menos»).
       En móvil ya las tiene el recorte .frame, con el mismo radio. */
    .mockup {
      display: block;
      width: 100%;
      height: auto;
      border-radius: var(--radius-md);
    }
    .sticker {
      position: absolute;
      top: var(--sticker-top);
      right: var(--sticker-right);
      width: var(--sticker-width);
      height: auto;
    }
    .mobile-shot {
      display: none;
    }

    @media (max-width: 1100px) {
      /* En pantallas estrechas la tarjeta apilada es más alta que la ventana: sin efecto. */
      :host {
        position: static;
      }
      .stage {
        flex-direction: column;
        gap: var(--spacing-16);
        min-height: 0;
      }
      .info {
        width: 100%;
        gap: var(--spacing-12);
      }
      .visual {
        align-self: center;
        width: 100%;
        max-width: 800px;
        margin: 0;
      }
      .sticker {
        top: -48px;
        right: 0;
        width: 120px;
      }
    }

    /* Móvil (Paper, «Home — Móvil» · Proyectos): título y etiquetas, captura, texto y botón. Sin
       apilado y sin solape entre tarjetas. Los bloques se "disuelven" (display: contents) para
       poner la captura entre el título y el texto sin duplicar el HTML. */
    @media (max-width: 767px) {
      :host(:not(:first-child)) {
        margin-top: 0;
      }
      .card {
        box-shadow: none;
      }
      .stage {
        gap: var(--spacing-8);
        padding: var(--spacing-10) var(--spacing-gutter) var(--spacing-12);
      }
      .info,
      .visual {
        display: contents;
      }
      .head {
        gap: var(--spacing-4);
      }
      h3 {
        font-size: var(--text-heading-xl);
      }
      /* Nota «Adaptación móvil»: heading-xl es para nombres cortos; los largos usan heading-lg. */
      .long-name h3 {
        font-size: var(--text-heading-lg);
      }
      .foot {
        order: 1;
        gap: 20px;
      }
      .foot p {
        font-size: var(--text-body);
      }
      .mockup,
      .sticker {
        display: none;
      }
      /* La captura va a tamaño real (780px), recortada y sangrando por la derecha. */
      .mobile-shot {
        position: relative;
        display: block;
        flex-shrink: 0;
        width: calc(100% + var(--spacing-gutter));
      }
      .frame {
        height: 300px;
        overflow: clip;
        border-radius: var(--radius-md) 0 0 var(--radius-md);
      }
      .flat {
        display: block;
        width: 780px;
        max-width: none;
        height: auto;
      }
      /* En 292/176 sobre los 390px del artboard, medido desde la derecha. */
      /* Arriba a la derecha de la imagen, sea cual sea el largo del título (decisión de Sami,
         22/11/2026). Medidas de Paper respecto a la imagen: 30px por encima y a 10px del borde
         derecho (en el artboard, 292/176 sobre la tarjeta con la imagen en 24/206). */
      .sticker-mobile {
        position: absolute;
        top: -30px;
        right: 10px;
        display: block;
        width: 88px;
        height: 88px;
        rotate: var(--sticker-rotate);
        transform-origin: 0 0;
        object-fit: contain;
      }
    }
  `,
})
export class ProjectCard {
  readonly project = input.required<Project>();

  protected readonly buttonVariant = computed(() =>
    this.project().theme === 'orange' ? 'cta-dark' : 'cta-light',
  );
}
