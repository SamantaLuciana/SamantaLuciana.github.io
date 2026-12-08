import { Component } from '@angular/core';

@Component({
  selector: 'app-projects-header',
  template: `
    <section id="proyectos">
      <div class="stage">
        <div class="titles">
          <p class="eyebrow">001 - Proyectos seleccionados</p>
          <h2><span>Hecho a mano,</span><span>servido caliente.</span></h2>
        </div>
        <p class="intro">
          Una selección de interfaces, tablas y sistemas que construí entre 2023 y 2026. Cada uno
          con su receta.
        </p>
      </div>
    </section>
  `,
  styles: `
    .stage {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--spacing-8);
      max-width: var(--breakpoint-xl);
      margin-inline: auto;
      padding: var(--spacing-section) var(--spacing-gutter) var(--spacing-12);
    }
    .titles {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-md), 6.7vw, var(--text-heading-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    h2 span {
      display: block;
    }
    .intro {
      flex-shrink: 0;
      width: 360px;
      margin: 0;
      font-size: var(--text-body);
      line-height: var(--leading-snug);
    }

    @media (max-width: 900px) {
      .stage {
        flex-direction: column;
        align-items: flex-start;
      }
      .intro {
        width: 100%;
        max-width: 360px;
      }
    }

    /* Móvil (Paper, «Home — Móvil» · Proyectos header). */
    @media (max-width: 767px) {
      .stage {
        gap: var(--spacing-4);
        padding: var(--spacing-12) var(--spacing-gutter) var(--spacing-10);
      }
      .eyebrow {
        font-weight: var(--font-weight-medium);
        line-height: 18px;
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
    }
  `,
})
export class ProjectsHeader {}
