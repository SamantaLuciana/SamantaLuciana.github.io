import { Component, input } from '@angular/core';
import { Skill } from '../../data/skills';

@Component({
  selector: 'app-skill-card',
  template: `
    <article [class]="'card card--' + skill().theme">
      <img
        class="pattern"
        [src]="skill().pattern"
        alt=""
        width="560"
        height="560"
        [style.left.px]="skill().patternOffset.left"
        [style.top.px]="skill().patternOffset.top"
      />
      <h3>{{ skill().title }}</h3>
      <ul role="list">
        @for (item of skill().items; track item) {
          <li>{{ item }}</li>
        }
      </ul>
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-35);
      height: 100%;
      overflow: clip;
      padding: var(--spacing-card);
      border-radius: var(--radius-lg);
    }
    .card--pink {
      background: var(--color-brand-primary);
    }
    .card--teal {
      background: var(--color-brand-secondary);
    }
    .card--orange {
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
    h3,
    ul {
      position: relative;
      margin: 0;
    }
    h3 {
      color: var(--color-text-on-brand);
      font-size: var(--text-heading-sm);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    ul {
      padding: 0;
      list-style: none;
      font-weight: var(--font-weight-bold);
    }

    /* Móvil (Paper, «Home — Móvil» · Ingredientes). */
    @media (max-width: 767px) {
      .card {
        gap: var(--spacing-12);
      }
    }
  `,
})
export class SkillCard {
  readonly skill = input.required<Skill>();
}
