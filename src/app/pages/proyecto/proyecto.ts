import { Title } from '@angular/platform-browser';
import { Component, computed, effect, inject, input } from '@angular/core';
import { PROJECTS } from '../../data/projects';
import { CaseCaptures } from './case-captures';
import { CaseHero } from './case-hero';
import { CaseNext } from './case-next';
import { CaseRecipe } from './case-recipe';
import { CaseResults } from './case-results';
import { CaseSummary } from './case-summary';

/**
 * Página de detalle de un proyecto. Es una sola para todos: el slug de la ruta
 * decide qué proyecto se pinta, y el contenido sale de data/case-studies.
 */
@Component({
  selector: 'app-proyecto',
  imports: [CaseHero, CaseSummary, CaseCaptures, CaseRecipe, CaseResults, CaseNext],
  template: `
    @if (project(); as project) {
      @if (project.caseStudy; as study) {
        <div [class]="'theme-' + project.theme">
          <app-case-hero [project]="project" [study]="study" />
          <app-case-summary [summary]="study.summary" />
          <app-case-captures [captures]="study.captures" />
          <app-case-recipe [recipe]="study.recipe" />
          <app-case-results [results]="study.results" />
          @if (next(); as next) {
            <app-case-next [next]="next" />
          }
        </div>
      } @else {
        <section class="container empty">
          <h1>{{ project.name }}</h1>
          <p>Próximamente.</p>
        </section>
      }
    } @else {
      <section class="container empty">
        <h1>Proyecto no encontrado</h1>
      </section>
    }
  `,
  styles: `
    .empty {
      padding-block: var(--spacing-section);
    }
    h1 {
      margin: 0 0 var(--spacing-6);
      font-size: var(--text-heading-xl);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-display);
    }
  `,
})
export class Proyecto {
  private readonly title = inject(Title);

  /** Parámetro de ruta :slug, enlazado con withComponentInputBinding. */
  readonly slug = input.required<string>();
  protected readonly project = computed(() => PROJECTS.find((p) => p.slug === this.slug()));

  /** El proyecto que sigue en la lista; tras el último, vuelve al primero. */
  protected readonly next = computed(() => {
    const index = PROJECTS.findIndex((p) => p.slug === this.slug());
    return index < 0 ? undefined : PROJECTS[(index + 1) % PROJECTS.length];
  });

  constructor() {
    effect(() => {
      const name = this.project()?.name;
      this.title.setTitle(name ? `${name} · Samanta Dallesso` : 'Samanta Dallesso');
    });
  }
}
