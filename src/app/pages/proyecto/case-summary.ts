import { Component, input } from '@angular/core';
import { FileteadoCard } from '../../components/fileteado-card';
import { CaseStudy } from '../../data/models';

@Component({
  selector: 'app-case-summary',
  imports: [FileteadoCard],
  template: `
    <section>
      <div class="stage">
        <div class="intro">
          <p class="eyebrow">El proyecto</p>
          <h2>{{ summary().statement }}</h2>
        </div>

        <div class="cards">
          <app-fileteado-card
            theme="pink"
            [pattern]="{ src: 'images/fileteado-1.svg', left: -8, top: -96 }"
            [heading]="summary().challenge.title"
          >
            <p>{{ summary().challenge.text }}</p>
          </app-fileteado-card>
          <app-fileteado-card
            theme="dark"
            [pattern]="{ src: 'images/fileteado-4.svg', left: 0, top: 0, size: 1080 }"
            [heading]="summary().solution.title"
          >
            <p>{{ summary().solution.text }}</p>
          </app-fileteado-card>
        </div>
      </div>
    </section>
  `,
  styles: `
    .stage {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-stack-lg);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-section-lg) var(--spacing-gutter) var(--spacing-section);
    }
    .intro {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .eyebrow {
      font-weight: var(--font-weight-medium);
    }
    h2 {
      flex-shrink: 0;
      width: min(1040px, 100%);
      margin: 0;
      font-size: clamp(var(--text-heading-sm), 3.9vw, var(--text-heading-md));
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    .cards {
      display: flex;
      gap: var(--spacing-6);
      padding-left: 232px;
    }
    /* Tarjeta · Fileteado (spec 015). */
    app-fileteado-card {
      flex: 1;
      gap: 20px;
    }
    app-fileteado-card p {
      margin: 0;
    }

    @media (max-width: 1100px) {
      .intro {
        flex-direction: column;
      }
      .cards {
        flex-direction: column;
        padding-left: 0;
      }
    }

    /* Móvil (Paper, «Case study · Móvil» · Resumen). */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-10);
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .intro {
        gap: var(--spacing-4);
      }
      h2 {
        font-size: var(--text-lead);
        line-height: var(--leading-snug);
      }
      .cards {
        gap: var(--spacing-4);
      }
    }
  `,
})
export class CaseSummary {
  readonly summary = input.required<CaseStudy['summary']>();
}
