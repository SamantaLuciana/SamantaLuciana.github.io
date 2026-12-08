import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { Bubble } from '../components/bubble';
import { Button } from '../components/button';
import { SITE } from '../data/site';
import { MotionService } from '../services/motion';
import { ScrollService } from '../services/scroll';

interface NavLink {
  label: string;
  path: string;
  /**
   * Id de una sección de la Home a la que bajar. El scroll se hace sin añadir
   * `#sección` a la URL, para que al recargar la página se empiece arriba.
   */
  section?: string;
  /** Si es true solo se marca activo con la URL idéntica; si no, también con sub-rutas. */
  exact: boolean;
}

/**
 * Cabecera: logo y menú. En escritorio, la cápsula con los enlaces; en móvil (≤ 767px), un botón
 * «Menú» que abre una capa a pantalla completa (artboard «Móvil — Menú abierto» de Paper).
 */
@Component({
  selector: 'app-nav',
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive, Button, Bubble],
  host: { '(document:keydown.escape)': 'close()' },
  template: `
    <header>
      <div class="stage">
        <a routerLink="/" class="logo">
          <img ngSrc="images/logo-sd.png" alt="Samanta Dallesso, inicio" width="128" height="86" priority />
        </a>
        <nav class="desktop" aria-label="Principal">
          <ul role="list">
            @for (link of links; track link.label) {
              <li>
                @if (link.section; as section) {
                  <!-- Sin routerLink: a la URL actual el router haría su propio scroll arriba y desharía el nuestro. -->
                  <a appBubble [href]="link.path" (click)="goToSection(section, $event)"
                    ><span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>{{ link.label }}</a
                  >
                } @else {
                  <a
                    appBubble
                    [routerLink]="link.path"
                    routerLinkActive="active"
                    [routerLinkActiveOptions]="{ exact: link.exact }"
                    ><span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>{{ link.label }}</a
                  >
                }
              </li>
            }
          </ul>
        </nav>
        <button
          #toggle
          type="button"
          class="toggle"
          aria-controls="menu-movil"
          [attr.aria-expanded]="open()"
          (click)="show()"
        >
          Menú
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 7h14M3 13h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </header>

    <!-- Capa del menú móvil. Siempre en el DOM para poder animar la entrada; cerrada es inert. -->
    <div
      id="menu-movil"
      class="sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      [class.open]="open()"
      [inert]="!open()"
    >
      <div class="sheet-top">
        <a routerLink="/" class="logo" (click)="close()">
          <img ngSrc="images/logo-sd.png" alt="Samanta Dallesso, inicio" width="128" height="86" />
        </a>
        <button #closeButton type="button" class="close" (click)="close()">
          Cerrar
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <nav aria-label="Principal (móvil)">
        <ul role="list" class="sheet-links">
          @for (link of links; track link.label; let i = $index) {
            <li [style.--i]="i">
              @if (link.section; as section) {
                <a [href]="link.path" (click)="goToSection(section, $event)">
                  <span class="name">{{ link.label }}</span>
                  <span class="index">{{ pad(i + 1) }}</span>
                </a>
              } @else {
                <a
                  [routerLink]="link.path"
                  routerLinkActive="current"
                  [routerLinkActiveOptions]="{ exact: link.exact }"
                  #rla="routerLinkActive"
                  [attr.aria-current]="rla.isActive ? 'page' : null"
                  (click)="close()"
                >
                  <span class="name">{{ link.label }}</span>
                  <span class="index">{{ rla.isActive ? '● Estás aquí' : pad(i + 1) }}</span>
                </a>
              }
            </li>
          }
        </ul>
      </nav>

      <!-- El mate es un sticker: decorativo y quieto. -->
      <img class="sheet-sticker" ngSrc="images/sticker-mate.png" alt="" width="712" height="712" />

      <div class="sheet-contact">
        <a class="mail" [href]="'mailto:' + site.email">{{ site.email }}</a>
        <ul role="list" class="sheet-buttons">
          <li><app-button [href]="site.linkedin" variant="outline" size="md">LinkedIn</app-button></li>
          <li><app-button [href]="site.github" variant="outline" size="md">GitHub</app-button></li>
          @if (site.cv; as cv) {
            <li><app-button [href]="cv" variant="pink" size="md" download>Descargar CV</app-button></li>
          }
        </ul>
      </div>
    </div>
  `,
  styles: `
    header {
      position: absolute;
      inset: var(--spacing-nav-top) 0 auto;
      z-index: 10;
    }
    .stage {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding-inline: var(--spacing-gutter);
    }
    .logo img {
      width: 128px;
      height: auto;
    }
    .desktop ul {
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
      margin: 0;
      padding: var(--spacing-2);
      list-style: none;
      border-radius: var(--radius-full);
      background: var(--nav-pill-bg, color-mix(in srgb, var(--color-bg-surface) 35%, transparent));
      backdrop-filter: blur(8px);
    }
    /* Paper, matriz de estados · nav-item: en hover, burbuja bg-inverse al 15 % desde el cursor;
       el texto no cambia y el enlace activo no tiene hover. */
    .desktop a {
      position: relative;
      isolation: isolate;
      display: block;
      overflow: hidden;
      padding: 10px 20px;
      border-radius: var(--radius-full);
      color: var(--color-text-primary);
      font-size: var(--text-body-sm);
      font-weight: var(--font-weight-medium);
      line-height: var(--leading-snug);
      text-decoration: none;
    }
    /* Recorte con forma de cápsula (ver el botón): sin él asomaban restos en las esquinas. */
    .desktop .bubble-clip {
      position: absolute;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      border-radius: inherit;
      pointer-events: none;
    }
    /* Capa del tamaño del enlace con un recorte circular que crece desde el cursor (ver el botón):
       nada existe fuera del enlace, así que no puede dejar restos. */
    .desktop .bubble {
      position: absolute;
      inset: 0;
      background: color-mix(in srgb, var(--color-bg-inverse) 15%, transparent);
      clip-path: circle(0 at var(--x, 50%) var(--y, 50%));
      transition: clip-path 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @media (hover: hover) {
      .desktop a:not(.active):hover .bubble {
        clip-path: circle(calc(var(--d, 300px) / 2) at var(--x, 50%) var(--y, 50%));
        transition-duration: 0.5s;
      }
    }
    .desktop a:not(.active):focus-visible .bubble {
      clip-path: circle(calc(var(--d, 300px) / 2) at var(--x, 50%) var(--y, 50%));
      transition-duration: 0.5s;
    }
    .desktop a:focus-visible {
      outline: 2px solid var(--color-text-primary);
      outline-offset: 3px;
    }
    .desktop a.active {
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    .desktop a.active .bubble {
      display: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .desktop .bubble,
      .desktop a:not(.active):hover .bubble,
      .desktop a:not(.active):focus-visible .bubble {
        clip-path: none;
        opacity: 0;
        transition: opacity 0.15s;
      }
      .desktop a:not(.active):hover .bubble,
      .desktop a:not(.active):focus-visible .bubble {
        opacity: 1;
      }
    }
    /* Botones de píldora del menú móvil («Menú» y «Cerrar»): 44px de alto como mínimo. */
    .toggle,
    .close {
      display: none;
      align-items: center;
      gap: 10px;
      min-height: 44px;
      padding: 12px 18px;
      border: 0;
      border-radius: var(--radius-full);
      font: inherit;
      font-size: var(--text-body-sm);
      font-weight: var(--font-weight-medium);
      line-height: var(--leading-snug);
      letter-spacing: normal;
      cursor: pointer;
    }
    /* Sobre fondo oscuro (case study de tema oscuro), styles.css cambia estas variables. */
    .toggle {
      background: var(--nav-toggle-bg, var(--color-bg-inverse));
      color: var(--nav-toggle-fg, var(--color-text-inverse));
    }
    /* «Menú» y «Cerrar» solo tienen pressed (spec 003, R7): se encogen y rebotan al soltar. */
    .toggle,
    .close {
      transition: scale 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .toggle:active,
    .close:active {
      scale: 0.96;
      transition: scale 0.1s ease-out;
    }
    .close {
      display: flex;
      background: var(--color-bg-canvas);
      color: var(--color-text-primary);
    }
    .sheet {
      display: none;
    }

    @media (max-width: 767px) {
      header {
        inset: 20px 0 auto;
      }
      .logo img {
        width: 84px;
      }
      .desktop {
        display: none;
      }
      .toggle {
        display: flex;
      }
      /* Capa a pantalla completa. Se abre como una cortina circular desde el botón «Menú». */
      .sheet {
        position: fixed;
        inset: 0;
        z-index: 100;
        display: flex;
        flex-direction: column;
        padding: 20px var(--spacing-gutter) var(--spacing-8);
        /* La caja del mate girado sobresale, pero es transparente: sin barra de scroll horizontal. */
        overflow-x: hidden;
        overflow-y: auto;
        background: var(--color-bg-inverse);
        color: var(--color-text-inverse);
        clip-path: circle(0 at calc(100% - 70px) 42px);
        visibility: hidden;
        transition:
          clip-path 0.5s cubic-bezier(0.165, 0.84, 0.44, 1),
          visibility 0s 0.5s;
      }
      .sheet.open {
        clip-path: circle(150% at calc(100% - 70px) 42px);
        visibility: visible;
        transition: clip-path 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
      }
      .sheet-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .sheet-links {
        margin: 74px 0 0;
        padding: 0;
        list-style: none;
      }
      /* Los enlaces entran escalonados (0,06 s entre uno y otro) al abrirse. */
      .sheet-links li {
        border-bottom: 1px solid var(--color-border-inverse);
        opacity: 0;
        translate: 0 24px;
        transition:
          opacity 0.4s ease,
          translate 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
      }
      .sheet.open .sheet-links li {
        opacity: 1;
        translate: 0 0;
        transition-delay: calc(0.15s + var(--i) * 0.06s);
      }
      .sheet-links a {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--spacing-4);
        padding-block: 20px;
        color: var(--color-text-inverse);
        text-decoration: none;
      }
      .name {
        font-size: var(--text-heading-md);
        font-weight: var(--font-weight-bold);
        letter-spacing: var(--tracking-display);
        line-height: var(--leading-display);
      }
      .index {
        flex-shrink: 0;
        color: var(--color-text-inverse-tertiary);
        font-size: var(--text-label);
        line-height: 18px;
      }
      .sheet-links a.current,
      .sheet-links a.current .index {
        color: var(--color-brand-primary);
      }
      /* La imagen ya trae 12° de giro y en Paper va a −10°: se gira −22°. Mide 166px porque su caja
         incluye ese giro; los márgenes lo compensan para que ocupe lo mismo que 140px. */
      .sheet-sticker {
        align-self: flex-end;
        width: 166px;
        height: auto;
        margin: 19px -5px 19px 0;
        rotate: -22deg;
        pointer-events: none;
      }
      .sheet-contact {
        display: flex;
        flex-direction: column;
        gap: 20px;
        margin-top: auto;
      }
      .mail {
        color: var(--color-text-inverse);
        font-size: var(--text-body-lg);
        font-weight: var(--font-weight-medium);
        line-height: 24px;
        text-decoration: none;
      }
      .sheet-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: var(--spacing-3);
        margin: 0;
        padding: 0;
        list-style: none;
      }
    }

    @media (max-width: 767px) and (prefers-reduced-motion: reduce) {
      .sheet,
      .sheet.open,
      .sheet-links li,
      .sheet.open .sheet-links li {
        transition: none;
      }
    }
  `,
})
export class Nav {
  private readonly scroll = inject(ScrollService);
  private readonly motion = inject(MotionService);
  private readonly document = inject(DOCUMENT);
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  protected readonly site = SITE;
  /** Menú móvil abierto. */
  protected readonly open = signal(false);

  protected readonly links: NavLink[] = [
    { label: 'Inicio', path: '/', exact: true },
    { label: 'Proyectos', path: '/', section: 'proyectos', exact: true },
    { label: 'Sobre mí', path: '/sobre-mi', exact: false },
  ];

  constructor() {
    // Al cambiar de página, el menú se cierra.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.close());
  }

  protected show(): void {
    this.open.set(true);
    this.motion.lockScroll(true);
    // El foco pasa a «Cerrar» cuando la capa deja de ser inert (en el siguiente fotograma).
    this.document.defaultView?.requestAnimationFrame(() => this.closeButton().nativeElement.focus());
  }

  protected close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.motion.lockScroll(false);
    this.toggle().nativeElement.focus();
  }

  protected pad(value: number): string {
    return String(value).padStart(2, '0');
  }

  /** Baja a una sección de la Home, yendo antes a la Home si estamos en otra página. */
  protected goToSection(section: string, event: Event): void {
    event.preventDefault();
    this.close();
    this.scroll.toHomeSection(section);
  }
}
