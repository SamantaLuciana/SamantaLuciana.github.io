import { Component, input } from '@angular/core';
import { CaseStudy } from '../../data/models';

@Component({
  selector: 'app-case-summary',
  template: `
    <section>
      <div class="stage">
        <div class="intro">
          <p class="eyebrow">El proyecto</p>
          <h2>{{ summary().statement }}</h2>
        </div>

        <div class="cards">
          <article class="card card--challenge">
            <img
              class="pattern"
              src="images/fileteado-1.svg"
              alt=""
              width="560"
              height="560"
            />
            <h3>{{ summary().challenge.title }}</h3>
            <p>{{ summary().challenge.text }}</p>
          </article>
          <article class="card card--solution">
            <img
              class="pattern"
              src="images/fileteado-4.svg"
              alt=""
              width="1080"
              height="1080"
            />
            <h3>{{ summary().solution.title }}</h3>
            <p>{{ summary().solution.text }}</p>
          </article>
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
    .card {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 20px;
      overflow: clip;
      padding: var(--spacing-10);
      border-radius: var(--radius-lg);
    }
    .card--challenge {
      background: var(--color-brand-primary);
    }
    .card--solution {
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    .pattern {
      position: absolute;
      max-width: none;
      mix-blend-mode: soft-light;
      opacity: 0.2;
      pointer-events: none;
    }
    /* Crece lo justo para cubrir la tarjeta (más el desplazamiento hacia la izquierda): en anchos intermedios las tarjetas miden más de 560px y quedaba una franja lisa. */
    .card--challenge .pattern {
      top: -96px;
      left: -8px;
      width: max(560px, calc(100% + 20px));
      height: auto;
      aspect-ratio: 1;
    }
    .card--solution .pattern {
      top: 0;
      left: 0;
      width: 1080px;
      height: 1080px;
      filter: invert(100%);
    }
    h3,
    p {
      position: relative;
      margin: 0;
    }
    h3 {
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    .card--challenge h3 {
      color: var(--color-text-on-brand);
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
      .card {
        padding: 28px;
        border-radius: 32px;
      }
    }
  `,
})
export class CaseSummary {
  readonly summary = input.required<CaseStudy['summary']>();
}
