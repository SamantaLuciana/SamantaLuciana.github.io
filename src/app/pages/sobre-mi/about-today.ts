import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import type { gsap } from 'gsap';
import { Button } from '../../components/button';
import { Sticker } from '../../components/sticker';
import { TODAY } from '../../data/about-story';
import { EASE } from '../../data/motion';
import { MotionService } from '../../services/motion';
import { ScrollService } from '../../services/scroll';
import { MOBILE } from './mobile-motion';

/** S7 · Hoy. Frase de cierre con una invitación a ver los proyectos o a charlar. */
@Component({
  selector: 'app-about-today',
  imports: [Button, Sticker],
  template: `
    <section>
      <div class="stage">
        <p class="label">{{ content.eyebrow }}</p>
        <h2>{{ content.statement }}</h2>
        <div class="actions">
          <app-button href="/" section="proyectos" variant="cta-dark" arrow>{{ content.cta }}</app-button>
          <a class="hint" href="#contacto" (click)="goToContact($event)">{{ content.hint }}</a>
        </div>
        <app-sticker [sticker]="content.sticker" />
      </div>
    </section>
  `,
  styles: `
    .stage {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-12);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-40) var(--spacing-gutter) var(--spacing-35);
    }
    /* Medido desde la derecha del escenario de 1440px: si la ventana es menor, no se sale. */
    .stage app-sticker {
      left: calc(100% - 1440px + var(--left));
    }
    h2 {
      width: min(1180px, 100%);
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--spacing-6);
    }
    .hint {
      color: var(--color-text-secondary);
      line-height: 22px;
      text-decoration: none;
    }
    .hint:hover {
      color: var(--color-text-primary);
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · S7): la frase baja a 40px y las acciones van en columna.
       La quebrada no está en el diseño móvil: con la frase a todo el ancho, la taparía. */
    @media (max-width: 1023px) {
      .stage {
        gap: var(--spacing-8);
        max-width: 640px;
        padding: var(--spacing-16) var(--spacing-gutter);
      }
      h2 {
        font-size: var(--text-heading-sm);
        letter-spacing: var(--tracking-heading);
        line-height: var(--leading-heading);
      }
      .actions {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--spacing-4);
      }
      .hint {
        font-size: var(--text-body-sm);
        line-height: 20px;
      }
      app-sticker {
        display: none;
      }
    }
  `,
})
export class AboutToday {
  private readonly scroll = inject(ScrollService);
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private context?: gsap.Context;
  private destroyed = false;

  protected readonly content = TODAY;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  /**
   * Móvil (spec 010): la frase se parte en palabras, que empiezan al 18 % y se encienden una a una
   * con el scroll, como si se leyeran en voz alta (coreografía, S7). Sin pin. La versión de
   * escritorio es la spec 006. SplitText conserva el texto completo para lectores de pantalla.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const { gsap, SplitText } = await this.motion.load();
    if (this.destroyed) return;
    const root = this.host;

    this.context = gsap.context(() => {
      gsap.matchMedia().add(MOBILE, () => {
        const phrase = root.querySelector<HTMLElement>('h2');
        if (!phrase) return;
        const split = SplitText.create(phrase, { type: 'words' });
        gsap.fromTo(
          split.words,
          { opacity: 0.18 },
          { opacity: 1, ease: EASE.scrub, stagger: 0.1, scrollTrigger: { trigger: phrase, start: 'top 80%', end: 'bottom 55%', scrub: true } },
        );
        return () => split.revert();
      });
    }, root);
  }

  /** Baja al contacto (el pie de la web) sin añadir #contacto a la dirección. */
  protected goToContact(event: Event): void {
    event.preventDefault();
    this.scroll.toSection('contacto');
  }
}
