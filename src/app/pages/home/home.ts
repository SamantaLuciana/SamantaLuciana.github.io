import { Component } from '@angular/core';
import { ProjectCard } from '../../components/project-card';
import { PROJECTS } from '../../data/projects';
import { About } from './about';
import { Hero } from './hero';
import { Marquee } from './marquee';
import { ProjectsHeader } from './projects-header';

@Component({
  selector: 'app-home',
  imports: [Hero, Marquee, ProjectsHeader, ProjectCard, About],
  template: `
    <app-hero />
    <app-marquee />
    <app-projects-header />
    <div class="stack">
      @for (project of projects; track project.slug) {
        <app-project-card [project]="project" />
      }
    </div>
    <app-about />
  `,
  styles: `
    /* Contenedor de las tarjetas sticky: cada una se queda fija hasta que la tapa la siguiente. */
    .stack {
      display: block;
    }
  `,
})
export class Home {
  protected readonly projects = PROJECTS;
}
