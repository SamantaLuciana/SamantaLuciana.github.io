import { Component, computed, input } from '@angular/core';
import { FileteadoCard, FileteadoPattern } from '../../components/fileteado-card';
import { CaseStudy, MetricTheme } from '../../data/models';

/** Fileteado de fondo de cada tarjeta, según su color. */
const PATTERNS: Record<MetricTheme, FileteadoPattern> = {
  teal: { src: 'images/fileteado-2.svg', left: 0, top: 0 },
  pink: { src: 'images/fileteado-1.svg', left: -60, top: -150 },
  orange: { src: 'images/fileteado-3.svg', left: -48, top: -17 },
};

@Component({
  selector: 'app-case-results',
  imports: [FileteadoCard],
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
            <li>
              <app-fileteado-card [theme]="metric.theme" [pattern]="metric.pattern">
                <p class="value">{{ metric.value }}</p>
                <p class="text">{{ metric.label }}</p>
              </app-fileteado-card>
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
    /* Tarjeta · Fileteado (spec 015). La cifra no es un título: se queda grande (96px). */
    app-fileteado-card {
      justify-content: space-between;
      gap: var(--spacing-8);
      height: 100%;
      min-height: 360px;
    }
    .value,
    .text {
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
    .theme-teal .value,
    .theme-pink .value {
      color: var(--color-text-on-brand);
    }
    /* No se llama .label: la clase global de styles.css la pondría en mayúsculas. */
    .text {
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
      app-fileteado-card {
        gap: 0;
        min-height: 220px;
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
