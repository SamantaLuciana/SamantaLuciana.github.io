import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { CaseStudy } from '../../data/models';

@Component({
  selector: 'app-case-recipe',
  imports: [NgOptimizedImage],
  template: `
    <section>
      <div class="stage">
        <header class="head">
          <div class="title">
            <p class="eyebrow">{{ recipe().eyebrow }}</p>
            <h2>{{ recipe().title }}</h2>
          </div>
          <p class="intro">{{ recipe().intro }}</p>
          <img
            class="sticker"
            [ngSrc]="recipe().sticker.src"
            alt=""
            [width]="recipe().sticker.width"
            [height]="recipe().sticker.height"
            [style.--sticker-top]="recipe().sticker.top + 'px'"
            [style.--sticker-right]="recipe().sticker.right + 'px'"
            [style.--sticker-width]="recipe().sticker.displayWidth + 'px'"
          />
        </header>

        <ol class="steps" role="list">
          @for (step of steps(); track step.title) {
            <li>
              <span class="number">{{ step.number }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </li>
          }
        </ol>

        <div class="detail">
          <article class="highlight">
            <img class="pattern" src="images/fileteado-1.svg" alt="" width="560" height="560" />
            <p class="label">{{ recipe().highlight.label }}</p>
            <p class="big">{{ recipe().highlight.text }}</p>
          </article>
          <figure class="code">
            <img class="pattern pattern--a" src="images/fileteado-4.svg" alt="" width="1080" height="1080" />
            <img class="pattern pattern--b" src="images/fileteado-4.svg" alt="" width="1080" height="1080" />
            <pre><code>{{ recipe().code }}</code></pre>
          </figure>
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      border-radius: var(--radius-xl) var(--radius-xl) 0 0;
      background: var(--color-bg-inverse);
      color: var(--color-text-inverse);
    }
    .stage {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-stack-lg);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-section) var(--spacing-gutter);
    }
    .head {
      position: relative;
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
      color: var(--color-text-accent-inverse);
      font-weight: var(--font-weight-medium);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-lg), 8.4vw, var(--text-display-sm));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .intro {
      flex-shrink: 0;
      width: 380px;
      margin: 0;
      color: var(--color-text-inverse-secondary);
      font-size: var(--text-body);
      line-height: var(--leading-snug);
    }
    .sticker {
      position: absolute;
      top: var(--sticker-top);
      right: var(--sticker-right);
      width: var(--sticker-width);
      height: auto;
    }
    .steps {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .steps li {
      display: grid;
      grid-template-columns: 160px 480px 1fr;
      align-items: start;
      gap: var(--spacing-10);
      padding-block: var(--spacing-10);
      border-top: 1px solid var(--color-border-inverse);
    }
    .steps li:last-child {
      border-bottom: 1px solid var(--color-border-inverse);
    }
    .number {
      font-size: var(--text-heading-lg);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-display);
    }
    .steps h3 {
      margin: 0;
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    .steps p {
      margin: 0;
      color: var(--color-text-inverse-secondary);
    }
    .detail {
      display: flex;
      gap: var(--spacing-6);
    }
    .highlight,
    .code {
      position: relative;
      overflow: clip;
      margin: 0;
      padding: var(--spacing-10);
      border-radius: var(--radius-lg);
    }
    .highlight {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--spacing-6);
      justify-content: space-between;
      background: var(--color-brand-primary);
    }
    .code {
      flex-shrink: 0;
      width: 760px;
      border: 1px solid var(--color-border-inverse);
      background: var(--color-bg-code);
    }
    .pattern {
      position: absolute;
      max-width: none;
      mix-blend-mode: soft-light;
      opacity: 0.2;
      pointer-events: none;
    }
    /* Crece lo justo para cubrir la tarjeta (más el desplazamiento hacia la izquierda): en anchos intermedios las tarjetas miden más de 560px y quedaba una franja lisa. */
    .highlight .pattern {
      top: -40px;
      left: -120px;
      width: max(560px, calc(100% + 130px));
      height: auto;
      aspect-ratio: 1;
    }
    .code .pattern {
      top: -120px;
      width: 1080px;
      height: 1080px;
      filter: invert(100%);
    }
    .pattern--a {
      left: -8px;
    }
    .pattern--b {
      left: 551px;
    }
    .label,
    .big {
      position: relative;
      margin: 0;
    }
    .label {
      color: var(--color-text-primary);
      font-size: var(--text-caption);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: var(--leading-snug);
      text-transform: uppercase;
    }
    .big {
      color: var(--color-text-on-brand);
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    pre {
      position: relative;
      margin: 0;
      overflow-x: auto;
      font: inherit;
      font-size: var(--text-body-sm);
      line-height: var(--leading-body);
    }

    @media (max-width: 1100px) {
      .head {
        flex-direction: column;
        align-items: flex-start;
      }
      .intro {
        width: 100%;
        max-width: 380px;
      }
      .sticker {
        top: -40px;
        right: 0;
        width: 120px;
      }
      .steps li {
        grid-template-columns: 80px 1fr;
        gap: var(--spacing-4) var(--spacing-6);
      }
      .steps p {
        grid-column: 2;
      }
      .detail {
        flex-direction: column;
      }
      .code {
        width: 100%;
      }
    }

    /* Móvil (Paper, «Case study · Móvil» · La receta). Sin el sticker: no está en el diseño. */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-10);
        padding: var(--spacing-16) var(--spacing-gutter);
      }
      .head,
      .title {
        gap: var(--spacing-4);
      }
      h2 {
        font-size: var(--text-heading-md);
      }
      .intro {
        max-width: none;
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      .sticker {
        display: none;
      }
      .steps li {
        grid-template-columns: auto 1fr;
        align-items: baseline;
        gap: 10px var(--spacing-4);
        padding-block: var(--spacing-6);
      }
      .steps li:last-child {
        border-bottom: 0;
      }
      .number {
        color: var(--color-text-inverse-tertiary);
        font-size: var(--text-body-lg);
        letter-spacing: normal;
        line-height: 24px;
      }
      .steps h3 {
        font-size: var(--text-lead);
        line-height: 32px;
      }
      .steps p {
        grid-column: 1 / -1;
        font-size: var(--text-body-sm);
        line-height: var(--leading-body);
      }
      .detail {
        gap: var(--spacing-4);
      }
      .highlight {
        gap: var(--spacing-10);
        padding: 28px;
        border-radius: 32px;
      }
      .label {
        line-height: var(--leading-snug);
      }
      .big {
        font-size: var(--text-lead);
        line-height: var(--leading-snug);
      }
      .code {
        padding: var(--spacing-6) 20px;
      }
      /* Si una línea no cabe, el código se desplaza dentro de su caja; la página nunca. */
      pre {
        font-family: 'DM Mono', ui-monospace, monospace;
        font-size: 12px;
        line-height: 150%;
      }
    }
  `,
})
export class CaseRecipe {
  readonly recipe = input.required<CaseStudy['recipe']>();

  /** Pasos con su número de dos cifras: 01, 02… */
  protected readonly steps = computed(() =>
    this.recipe().steps.map((step, index) => ({
      ...step,
      number: String(index + 1).padStart(2, '0'),
    })),
  );
}
