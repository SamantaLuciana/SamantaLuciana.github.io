import { Component, computed, input } from '@angular/core';
import { CaseStudy, MetricTheme } from '../../data/models';

interface Pattern {
  src: string;
  left: number;
  top: number;
}

/** Fileteado de fondo de cada tarjeta, según su color. */
const PATTERNS: Record<MetricTheme, Pattern> = {
  teal: { src: 'images/fileteado-2.svg', left: 0, top: 0 },
  pink: { src: 'images/fileteado-1.svg', left: -60, top: -150 },
  orange: { src: 'images/fileteado-3.svg', left: -48, top: -17 },
};

@Component({
  selector: 'app-case-results',
  template: `
    <section>
      <div class="stage">
        <header class="head">
          <div class="title">
            <p class="eyebrow">{{ results().eyebrow }}</p>
            <h2>{{ results().title }}</h2>
          </div>
          <p class="intro">{{ results().intro }}</p>
        </header>

        <ul class="metrics" role="list">
          @for (metric of metrics(); track metric.value) {
            <li [class]="'metric metric--' + metric.theme">
              <img
                class="pattern"
                [src]="metric.pattern.src"
                alt=""
                width="560"
                height="560"
                [style.left.px]="metric.pattern.left"
                [style.top.px]="metric.pattern.top"
              />
              <p class="value">{{ metric.value }}</p>
              <p class="label">{{ metric.label }}</p>
            </li>
          }
        </ul>

        @if (results().quote; as quote) {
          <figure class="quote">
            <span class="mark" aria-hidden="true">“</span>
            <div>
              <blockquote>
                <p>{{ quote.text }}</p>
              </blockquote>
              <figcaption>{{ quote.author }}</figcaption>
            </div>
          </figure>
        }
      </div>
    </section>
  `,
  styles: `
    .stage {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-stack-md);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-section-lg) var(--spacing-gutter) var(--spacing-30);
    }
    .head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
    }
    .title {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .eyebrow {
      font-weight: var(--font-weight-medium);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .intro {
      flex-shrink: 0;
      width: 360px;
      margin: 0;
      line-height: var(--leading-snug);
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--spacing-grid-gap);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .metric {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--spacing-8);
      min-height: 360px;
      overflow: clip;
      padding: var(--spacing-10);
      border-radius: var(--radius-lg);
      color: var(--color-text-primary);
    }
    .metric--teal {
      background: var(--color-brand-secondary);
    }
    .metric--pink {
      background: var(--color-brand-primary);
    }
    .metric--orange {
      background: var(--color-brand-tertiary);
    }
    /* Crece lo justo para cubrir la tarjeta (más el desplazamiento hacia la izquierda): en anchos intermedios las tarjetas miden más de 560px y quedaba una franja lisa. */
    .pattern {
      position: absolute;
      width: max(560px, calc(100% + 60px));
      height: auto;
      aspect-ratio: 1;
      max-width: none;
      mix-blend-mode: soft-light;
      opacity: 0.2;
      pointer-events: none;
    }
    .value,
    .label {
      position: relative;
      margin: 0;
    }
    .value {
      font-size: var(--text-heading-xl);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    /* El blanco solo cumple como texto decorativo grande sobre turquesa y rosa. */
    .metric--teal .value,
    .metric--pink .value {
      color: var(--color-text-on-brand);
    }
    .label {
      font-size: var(--text-body-lg);
      line-height: var(--leading-snug);
    }
    .quote {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-8);
      margin: 0;
      padding: var(--spacing-12) 0 0 232px;
    }
    .mark {
      color: var(--color-text-accent);
      font-size: var(--text-display-sm);
      font-weight: var(--font-weight-bold);
      line-height: 70%;
    }
    .quote div {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    blockquote {
      margin: 0;
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    blockquote p {
      margin: 0;
    }
    figcaption {
      font-size: var(--text-label);
      letter-spacing: var(--tracking-caps);
      line-height: var(--leading-snug);
      text-transform: uppercase;
    }

    @media (max-width: 1100px) {
      .head {
        flex-direction: column;
        align-items: flex-start;
      }
      .intro {
        width: 100%;
        max-width: 360px;
      }
      .metrics {
        grid-template-columns: 1fr;
      }
      .quote {
        padding-left: 0;
      }
    }

    /* Móvil (Paper, «Case study · Móvil» · Resultados). */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-8);
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .head,
      .title {
        gap: var(--spacing-4);
      }
      h2 {
        font-size: var(--text-heading-sm);
        letter-spacing: var(--tracking-heading);
        line-height: var(--leading-heading);
      }
      .intro {
        max-width: none;
        color: var(--color-text-secondary);
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      .metrics {
        gap: var(--spacing-4);
      }
      .metric {
        gap: 0;
        min-height: 220px;
        padding: 28px;
      }
      .quote {
        flex-direction: column;
        gap: var(--spacing-4);
        padding-top: var(--spacing-6);
      }
      .mark {
        font-size: var(--text-heading-xl);
        line-height: 60%;
      }
      .quote div {
        gap: var(--spacing-4);
      }
      blockquote {
        font-size: var(--text-lead);
        line-height: var(--leading-snug);
      }
      figcaption {
        font-size: var(--text-caption);
        line-height: 16px;
      }
    }
  `,
})
export class CaseResults {
  readonly results = input.required<CaseStudy['results']>();

  protected readonly metrics = computed(() =>
    this.results().metrics.map((metric) => ({ ...metric, pattern: PATTERNS[metric.theme] })),
  );
}
