import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import type { gsap } from 'gsap';
import { EASE } from '../../data/motion';
import { MotionKit, MotionService } from '../../services/motion';
import { Bubble } from '../../components/bubble';
import { ScrollService } from '../../services/scroll';

/**
 * Subíndice fijo del capítulo (coreografía, S1): mientras se recorren las galerías del capítulo,
 * sus chips quedan fijos arriba a la derecha y un relleno negro se desliza hasta la galería que
 * se está viendo. Solo en escritorio y con movimiento; si no, no aparece (los chips de la portada
 * siguen ahí).
 */
@Component({
  selector: 'app-chapter-subnav',
  imports: [Bubble],
  template: `
    <nav [class.visible]="visible()" [attr.inert]="visible() ? null : ''" [attr.aria-label]="label()">
      <div class="track">
        <span class="fill" aria-hidden="true"></span>
        <ul>
          @for (chip of chips(); track chip.target; let index = $index) {
            <li>
              <a
                appBubble
                [href]="'#' + chip.target"
                [class.active]="index === active()"
                [attr.aria-current]="index === active() ? 'true' : null"
                (click)="goTo(chip.target, $event)"
                ><span class="bubble-clip" aria-hidden="true"><span class="bubble"></span></span>{{ chip.label }}</a
              >
            </li>
          }
        </ul>
      </div>
    </nav>
  `,
  styles: `
    nav {
      position: fixed;
      top: 24px;
      /* Alineado con el margen del contenido aunque la ventana sea más ancha que 1440px. */
      right: max(var(--spacing-gutter), calc((100vw - var(--breakpoint-xl)) / 2 + var(--spacing-gutter)));
      z-index: 20;
      opacity: 0;
      translate: 0 -12px;
      transition:
        opacity 0.3s ease,
        translate 0.3s ease;
      pointer-events: none;
    }
    nav.visible {
      opacity: 1;
      translate: 0 0;
      pointer-events: auto;
    }
    .track {
      position: relative;
      padding: var(--spacing-2);
      border-radius: var(--radius-full);
      background: color-mix(in srgb, var(--color-bg-surface) 85%, transparent);
      backdrop-filter: blur(8px);
    }
    /* El relleno ocupa toda la fila y se recorta con clip-path a la chip activa: así se desliza
       sin animar width ni left (solo transform, opacity y clip-path, como pide la coreografía). */
    .fill {
      position: absolute;
      inset: var(--spacing-2);
      border-radius: var(--radius-full);
      background: var(--color-bg-inverse);
      clip-path: inset(0 100% 0 0 round 999px);
    }
    ul {
      position: relative;
      display: flex;
      gap: var(--spacing-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Burbuja común (styles.css), gris al 15 % como los ítems del menú (spec 014). La chip activa
       ya tiene el relleno negro, así que no lleva burbuja. */
    a {
      position: relative;
      isolation: isolate;
      display: block;
      padding: 8px var(--spacing-4);
      border-radius: var(--radius-full);
      color: var(--color-text-primary);
      font-size: var(--text-label);
      font-weight: var(--font-weight-medium);
      line-height: 18px;
      text-decoration: none;
      transition: color 0.2s ease;
    }
    a.active {
      color: var(--color-text-inverse);
    }
    a.active .bubble {
      display: none;
    }
    @media (max-width: 1023px) {
      nav {
        display: none;
      }
    }
  `,
})
export class ChapterSubnav {
  readonly chips = input.required<{ label: string; target: string }[]>();
  readonly label = input.required<string>();

  private readonly motion = inject(MotionService);
  private readonly scroll = inject(ScrollService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  protected readonly visible = signal(false);
  protected readonly active = signal(0);

  private kit?: MotionKit;
  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.setup());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  protected goTo(id: string, event: Event): void {
    event.preventDefault();
    this.scroll.toSection(id);
  }

  private async setup(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const kit = await this.motion.load();
    if (this.destroyed) return;
    this.kit = kit;
    const { gsap, ScrollTrigger } = kit;
    const chips = this.chips();
    const first = this.document.getElementById(chips[0].target);
    const last = this.document.getElementById(chips[chips.length - 1].target);
    if (!first || !last) return;

    this.context = gsap.context(() => {
      gsap.matchMedia().add('(min-width: 1024px)', () => {
        this.moveFill(0, false);

        // Visible desde que la primera galería llega arriba hasta que la última se va.
        // Visible desde que la primera galería llega arriba hasta que la última se va. Son dos
        // triggers y no uno de "first" a "last": la primera galería está fijada (pin) y un único
        // trigger calculaba su final sin el espacio que añade el pin.
        // refreshPriority -1: se recalculan después de los de las galerías, que pueden fijar
        // secciones y añadir espacio a la página.
        ScrollTrigger.create({
          trigger: first,
          start: 'top top',
          refreshPriority: -1,
          onEnter: () => this.visible.set(true),
          onLeaveBack: () => this.visible.set(false),
        });
        ScrollTrigger.create({
          trigger: last,
          start: 'bottom top',
          refreshPriority: -1,
          onEnter: () => this.visible.set(false),
          onLeaveBack: () => this.visible.set(true),
        });

        // La chip activa es la de la galería que ocupa el centro de la pantalla. Se pasa el
        // elemento y no "#id": dentro de gsap.context un selector se busca solo en este componente.
        chips.forEach((chip, index) => {
          const gallery = this.document.getElementById(chip.target);
          if (!gallery) return;
          ScrollTrigger.create({
            trigger: gallery,
            start: 'top center',
            end: 'bottom center',
            refreshPriority: -1,
            onToggle: (self) => {
              if (self.isActive) this.moveFill(index, true);
            },
          });
        });

        return () => this.visible.set(false);
      });
    }, this.host);
  }

  /** Recorta el relleno a la chip `index`; con `animate`, se desliza hasta ella. */
  private moveFill(index: number, animate: boolean): void {
    if (!this.kit) return;
    this.active.set(index);
    const links = this.host.querySelectorAll<HTMLElement>('a');
    const fill = this.host.querySelector<HTMLElement>('.fill');
    const link = links[index];
    if (!fill || !link) return;
    const left = link.offsetLeft;
    const right = fill.offsetWidth - (link.offsetLeft + link.offsetWidth);
    const clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
    if (animate) {
      this.kit.gsap.to(fill, { clipPath, duration: 0.4, ease: EASE.out, overwrite: 'auto' });
    } else {
      this.kit.gsap.set(fill, { clipPath });
    }
  }
}

