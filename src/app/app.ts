import { afterNextRender, Component, inject, NgZone } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Nav } from './layout/nav';
import { Footer } from './layout/footer';
import { MotionService } from './services/motion';
import { Preloader } from './services/preloader';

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
  private readonly preloader = inject(Preloader);
  private readonly zone = inject(NgZone);

  constructor() {
    // Tras el primer pintado: carga GSAP y arranca el scroll suave de Lenis en todo el sitio.
    afterNextRender(() => void this.motion.load());
    // Preloader de mates (spec 016), fuera de la zona: su animación no dispara detección de cambios.
    afterNextRender(() => this.zone.runOutsideAngular(() => void this.preloader.start()));
  }
}
