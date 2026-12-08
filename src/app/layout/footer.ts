import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Button } from '../components/button';
import { SITE } from '../data/site';
import { ScrollService } from '../services/scroll';

@Component({
  selector: 'app-footer',
  imports: [NgOptimizedImage, Button],
  template: `
    <footer id="contacto">
      <div class="stage">
        <div class="cta">
          <p class="eyebrow">003 - Contacto</p>
          <h2><span>¿Charlamos</span><span>con unos mates?</span></h2>
        </div>

        <div class="reach">
          <div class="mail">
            <p>Escribime a</p>
            <a [href]="'mailto:' + site.email">{{ site.email }}</a>
          </div>
          <ul role="list" class="links">
            <li><app-button [href]="site.linkedin" variant="outline" size="md">LinkedIn</app-button></li>
            <li><app-button [href]="site.github" variant="outline" size="md">GitHub</app-button></li>
            @if (site.cv; as cv) {
              <li><app-button [href]="cv" variant="pink" size="md" download>Descargar CV</app-button></li>
            }
          </ul>
        </div>

        <div class="legal">
          <p>© {{ year }} Samanta Dallesso</p>
          <p>Hecho con dulce de leche en Madrid</p>
          <button type="button" (click)="scrollToTop()">Volver arriba ↑</button>
        </div>

        <img
          class="sticker"
          ngSrc="images/sticker-mate.png"
          alt=""
          width="712"
          height="712"
        />
      </div>
    </footer>
  `,
  styles: `
    footer {
      overflow: clip;
      border-radius: var(--radius-xl) var(--radius-xl) 0 0;
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    .stage {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-24);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-30) var(--spacing-gutter) var(--spacing-12);
    }
    .cta {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-6);
    }
    .eyebrow {
      color: var(--color-text-accent-inverse);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-lg), 11.2vw, var(--text-display-lg));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    h2 span {
      display: block;
    }
    .reach {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .mail {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--spacing-3);
    }
    .mail p {
      margin: 0;
      color: var(--color-text-inverse-tertiary);
      font-size: var(--text-body);
      line-height: var(--leading-snug);
    }
    .mail a {
      padding-bottom: 6px;
      border-bottom: 3px solid var(--color-brand-primary);
      color: var(--color-text-inverse);
      font-size: clamp(28px, 4.2vw, var(--text-heading-md));
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
      text-decoration: none;
      overflow-wrap: anywhere;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-3);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .legal {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--spacing-4);
      padding-top: 28px;
      border-top: 1px solid var(--color-border-inverse);
    }
    .legal p,
    .legal button {
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      color: var(--color-text-inverse-tertiary);
      font: inherit;
      font-size: var(--text-caption);
      letter-spacing: var(--tracking-caps);
      line-height: var(--leading-snug);
      text-transform: uppercase;
    }
    /* Paper, matriz de estados · link-footer: en hover, texto claro y un subrayado que crece de
       izquierda a derecha (scaleX, no width); pressed a opacidad 0,7. */
    .legal button {
      position: relative;
      cursor: pointer;
      transition:
        color 0.25s,
        opacity 0.1s;
    }
    .legal button::after {
      content: '';
      position: absolute;
      right: 0;
      bottom: -4px;
      left: 0;
      height: 1px;
      background: currentColor;
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform 0.35s cubic-bezier(0.65, 0, 0.35, 1);
    }
    @media (hover: hover) {
      .legal button:hover {
        color: var(--color-text-inverse);
      }
      .legal button:hover::after {
        transform: scaleX(1);
      }
    }
    .legal button:focus-visible {
      color: var(--color-text-inverse);
    }
    .legal button:focus-visible::after {
      transform: scaleX(1);
    }
    .legal button:active {
      opacity: 0.7;
    }
    @media (prefers-reduced-motion: reduce) {
      .legal button::after {
        transition: none;
      }
    }
    .sticker {
      position: absolute;
      top: 48px;
      right: 21px;
      width: 278px;
      height: auto;
    }

    @media (max-width: 1100px) {
      .sticker {
        top: var(--spacing-8);
        right: var(--spacing-6);
        width: 140px;
      }
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · Contacto): todo en columna; el mate queda junto al botón
       del CV, sin tapar texto. */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-12);
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-8);
      }
      .eyebrow {
        font-weight: var(--font-weight-medium);
      }
      h2 {
        font-size: var(--text-heading-md);
      }
      .reach {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-12);
      }
      .mail p {
        font-size: var(--text-body-sm);
      }
      .mail a {
        position: relative;
        font-size: var(--text-body-lg);
        letter-spacing: var(--tracking-body);
        line-height: var(--leading-snug);
      }
      /* Área táctil de 44px sin cambiar el dibujo. */
      .mail a::after {
        content: '';
        position: absolute;
        inset: -5px 0;
      }
      .legal {
        flex-direction: column;
        gap: var(--spacing-3);
        padding-top: var(--spacing-6);
      }
      /* No está en el diseño móvil. */
      .legal button {
        display: none;
      }
      /* La imagen ya trae el giro de 12°: su caja equivale a la de Paper (120px girados en 238/462),
         medida desde la derecha. */
      .sticker {
        top: 462px;
        right: auto;
        left: calc(100% - 177px);
        width: 142px;
      }
    }
  `,
})
export class Footer {
  private readonly scroll = inject(ScrollService);

  protected readonly site = SITE;
  protected readonly year = new Date().getFullYear();

  protected scrollToTop(): void {
    this.scroll.toTop();
  }
}
