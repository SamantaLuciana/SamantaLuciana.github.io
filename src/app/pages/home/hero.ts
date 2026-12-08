import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-hero',
  imports: [NgOptimizedImage],
  template: `
    <section>
      <div class="stage">
        <div class="copy">
          <h1><span>Samanta</span><span>Dallesso</span></h1>
          <p>
            Frontend developer con conocimientos de bases de datos y backend. Interfaces con mate
            al lado y datos bien ordenados.
          </p>
        </div>
        <img
          class="sticker"
          ngSrc="images/sobre-mi/viajera.png"
          alt="Samanta sentada en un escalón con su valija y sus bolsos, ilustración en grabado"
          width="1086"
          height="1448"
          [priority]="!mobile"
        />
        <!-- Móvil: el mate, como en Paper. Sin prioridad y oculta, una imagen no se descarga: así el
             móvil se ahorra los 2,6 MB de la viajera. -->
        <img class="mate" ngSrc="images/sticker-mate.png" alt="" width="712" height="712" [priority]="mobile" />
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: 0 0 var(--radius-xl) var(--radius-xl);
      background: var(--color-brand-primary);
    }
    .stage {
      position: relative;
      display: flex;
      align-items: flex-end;
      min-height: 800px;
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-gutter);
    }
    .copy {
      display: flex;
      flex-direction: column;
      gap: 28px;
    }
    h1 {
      margin: 0;
      font-size: clamp(var(--text-heading-lg), 11.2vw, var(--text-display-lg));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    h1 span {
      display: block;
    }
    p {
      max-width: 560px;
      margin: 0;
      font-size: var(--text-body);
      line-height: var(--leading-snug);
    }
    /* La viajera es vertical: se apoya abajo, a la altura del texto, con un giro leve de pegatina.
       El giro es la pose de reposo, no una animación (los stickers no se mueven). */
    .sticker {
      position: absolute;
      right: 96px;
      bottom: 48px;
      width: 420px;
      height: auto;
      rotate: 3deg;
      filter: drop-shadow(0 18px 28px rgb(40 40 40 / 0.18));
    }
    .mate {
      display: none;
    }

    @media (max-width: 1100px) {
      .stage {
        min-height: 640px;
      }
      .sticker {
        right: var(--spacing-6);
        bottom: 40px;
        width: 280px;
      }
      /* Deja libre el sitio de la viajera: un sticker nunca tapa texto. */
      p {
        max-width: min(560px, calc(100% - 300px));
      }
    }

    /* Móvil (Paper, «Home — Móvil» · Hero). */
    @media (max-width: 767px) {
      .stage {
        min-height: 680px;
        padding: 0 var(--spacing-gutter) var(--spacing-10);
      }
      .copy {
        gap: 20px;
      }
      h1 {
        font-size: var(--text-heading-lg);
      }
      p {
        max-width: none;
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      .sticker {
        display: none;
      }
      /* La imagen ya trae el giro de 12°: su caja equivale a la de Paper (170px girados en 206/110),
         medida desde la derecha. */
      .mate {
        position: absolute;
        top: 110px;
        left: calc(100% - 219px);
        display: block;
        width: 202px;
        height: auto;
      }
    }
  `,
})
export class Hero {
  /** La ilustración principal cambia con el ancho, y con ella la imagen que se carga con prioridad. */
  protected readonly mobile =
    inject(DOCUMENT).defaultView?.matchMedia('(max-width: 767px)').matches ?? false;
}
