import { afterNextRender, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Nav } from './layout/nav';
import { Footer } from './layout/footer';
import { MotionService } from './services/motion';

@Component({
  imports: [RouterOutlet, Nav, Footer],
  selector: 'app-root',
  template: `
    <app-nav />
    <main>
      <router-outlet />
    </main>
    <app-footer />
  `,
})
export class App {
  private readonly motion = inject(MotionService);

  constructor() {
    // Tras el primer pintado: carga GSAP y arranca el scroll suave de Lenis en todo el sitio.
    afterNextRender(() => void this.motion.load());
  }
}
