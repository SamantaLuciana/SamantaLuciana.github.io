import { Component } from '@angular/core';
import { Button } from '../../components/button';
import { SKILLS } from '../../data/skills';
import { FileteadoCard } from '../../components/fileteado-card';

@Component({
  selector: 'app-about',
  imports: [Button, FileteadoCard],
  template: `
    <section>
      <div class="stage">
        <div class="intro">
          <p class="eyebrow">002 - Sobre mí</p>
          <div class="statement">
            <h2>
              Soy Sami, argentina en Madrid. Escribo frontend como se arma un buen asado: sin
              apuro, con buen fuego y pensado para compartir.
            </h2>
            <app-button href="/sobre-mi" variant="cta-dark" arrow>Conóceme mejor</app-button>
          </div>
        </div>

        <ul class="skills" role="list">
          @for (skill of skills; track skill.title) {
            <li>
              <app-fileteado-card [theme]="skill.theme" [pattern]="skill.pattern" [heading]="skill.title">
                <ul role="list">
                  @for (item of skill.items; track item) {
                    <li>{{ item }}</li>
                  }
                </ul>
              </app-fileteado-card>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .stage {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-60);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-section) var(--spacing-gutter) var(--spacing-30);
    }
    .intro {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .statement {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      align-items: flex-start;
      gap: var(--spacing-12);
      width: min(1040px, 100%);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-sm), 4.5vw, var(--text-heading-lg));
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    .skills {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--spacing-grid-gap);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Tarjeta · Fileteado (spec 015): título arriba y lista abajo, a 140px. */
    app-fileteado-card {
      gap: var(--spacing-35);
      height: 100%;
    }
    app-fileteado-card ul {
      margin: 0;
      padding: 0;
      list-style: none;
      font-weight: var(--font-weight-bold);
    }

    @media (max-width: 1100px) {
      .stage {
        gap: var(--spacing-24);
      }
      .intro {
        flex-direction: column;
      }
      .statement {
        width: 100%;
      }
      .skills {
        grid-template-columns: 1fr;
      }
    }

    /* Móvil (Paper, «Home — Móvil» · Sobre mí). */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-10);
        padding: var(--spacing-16) var(--spacing-gutter);
      }
      .intro,
      .statement {
        gap: var(--spacing-6);
      }
      .eyebrow {
        font-weight: var(--font-weight-medium);
        line-height: 18px;
      }
      h2 {
        font-size: var(--text-lead);
        line-height: var(--leading-snug);
      }
      .skills {
        gap: var(--spacing-4);
      }
      /* Paper, «Home — Móvil» · Ingredientes: relleno de 32px. */
      app-fileteado-card {
        --fileteado-card-padding: var(--spacing-card);
        gap: var(--spacing-12);
      }
    }
  `,
})
export class About {
  protected readonly skills = SKILLS;
}
