import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { MotionService } from './motion';

/** El mate de los stickers, en versión ligera (360 × 360). */
const MATE_SRC = 'images/preloader/mate.png';
/** Cuántos mates caen y de qué tamaño (px), según la pantalla. */
const RAIN_DESKTOP = { count: 24, min: 110, max: 190 };
const RAIN_MOBILE = { count: 12, min: 72, max: 120 };

/** Tiempos (s). Todo dura ≈3,5 s desde que empieza a cargar la página (caída lenta, pedida por Sami). */
/** Lo que tarda cada mate en cruzar la pantalla de arriba abajo. */
const FALL = 2.1;
/** Curva de la caída: arranca muy despacio y acaba deprisa (pedido de Sami). El telón usa la misma. */
const FALL_EASE = 'power3.in';
/** Los mates van saliendo, uno tras otro, a lo largo de este tiempo. */
const SPREAD = 1.1;
/** El telón empieza a bajar como muy tarde aquí, aunque la página o los mates no hayan llegado. */
const MAX_VISIBLE = 2.2;
/** El borde del telón baja este trecho (px) por detrás de los mates, para no cortar ninguno. */
const CURTAIN_LAG = 200;
/** Lo que se espera a la imagen del mate antes de seguir sin ella. */
const IMAGE_WAIT = 0.6;

/**
 * Preloader de matecitos (spec 016, «lluvia de mates»). La capa beige está en index.html, para
 * verse antes de que arranque Angular. Aquí se llena de mates que caen desde arriba, girando, a
 * distintos tamaños; cuando ha salido el último y la página está lista, el beige baja tras ellos como un telón.
 * (Única excepción a «los stickers no se mueven», pedida por Sami el 09/12/2026.)
 *
 * Sale en la primera carga de cada visita (sessionStorage); en localhost, siempre (lo decide el
 * script de index.html). Clic, toque o Esc lo saltan. Con movimiento reducido: solo un fundido.
 *
 * Las animaciones de entrada de la primera página esperan a `opening` para no ocurrir debajo.
 */
@Injectable({ providedIn: 'root' })
export class Preloader {
  private readonly document = inject(DOCUMENT);
  private readonly motion = inject(MotionService);

  private finish!: () => void;
  private open!: () => void;
  /** Se cumple cuando el preloader se ha ido (o enseguida, si no ha salido). */
  readonly done = new Promise<void>((resolve) => (this.finish = resolve));
  /** Se cumple cuando la capa empieza a abrirse (o enseguida, si no ha salido): las entradas
      de la primera página arrancan aquí, para verse mientras baja el telón. */
  readonly opening = new Promise<void>((resolve) => (this.open = resolve));

  private element: HTMLElement | null = null;
  private leaving = false;
  private skipRequested = false;
  private onSkip = () => this.skip();
  private onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') this.skip();
  };

  /** Arranca el preloader si está en pantalla. Se llama una vez, al arrancar la app. */
  async start(): Promise<void> {
    const element = this.document.getElementById('preloader');
    const visible = element && !this.document.documentElement.classList.contains('sin-preloader');
    if (!element || !visible) {
      element?.remove();
      this.open();
      this.finish();
      return;
    }
    this.element = element;
    this.document.querySelector('app-root')?.setAttribute('inert', '');
    element.addEventListener('click', this.onSkip);
    this.document.addEventListener('keydown', this.onKey);

    const ready = this.pageReady();

    if (this.motion.reducedMotion) {
      await ready;
      await this.fadeOut();
      return;
    }

    const [{ gsap }, mates] = await Promise.all([
      this.motion.load(),
      Promise.race([this.addMates(element), this.wait(IMAGE_WAIT).then(() => [])]),
    ]);
    this.motion.lockScroll(true);
    if (this.skipRequested || this.leaving) {
      await this.reveal(gsap, 0.5, 'power2.in');
      return;
    }

    // Cada mate cae de arriba abajo, despacio al principio y cada vez más rápido, y gira un poco.
    // Cuando ha salido el último y la página está lista, el beige baja detrás de ellos como un
    // telón, al mismo ritmo, y va dejando ver la página desde arriba.
    let lastOut: Promise<unknown> = Promise.resolve();
    if (mates.length) {
      const fall = this.document.defaultView?.innerHeight ?? 900;
      const timeline = gsap.timeline();
      mates.forEach(({ image, size, delay, turn }) => {
        timeline.fromTo(
          image,
          { y: -size, rotation: -turn / 2 },
          { y: fall + size, rotation: turn / 2, duration: FALL, ease: FALL_EASE },
          delay,
        );
      });
      lastOut = this.wait(SPREAD);
    }

    await Promise.race([Promise.all([ready, lastOut]), this.waitUntil(MAX_VISIBLE)]);
    if (!this.leaving) await this.reveal(gsap, FALL, FALL_EASE);
  }

  /** Clic, toque o Esc: se va ya. */
  private skip(): void {
    this.skipRequested = true;
    if (this.leaving || !this.element) return;
    if (this.motion.reducedMotion) {
      void this.fadeOut();
      return;
    }
    void this.motion.load().then(({ gsap }) => this.reveal(gsap, 0.5, 'power2.in'));
  }

  /**
   * Carga el mate y pone en la capa los que van a caer: repartidos a lo ancho por franjas (para que
   * no se amontonen en un lado), en orden de salida barajado, con tamaño y giro variados.
   */
  private async addMates(
    element: HTMLElement,
  ): Promise<{ image: HTMLImageElement; size: number; delay: number; turn: number }[]> {
    const view = this.document.defaultView;
    const loaded = await new Promise<boolean>((resolve) => {
      const probe = new Image();
      probe.onload = () => resolve(true);
      probe.onerror = () => resolve(false);
      probe.src = MATE_SRC;
    });
    if (!loaded || !view || this.leaving) return [];

    const rain = view.matchMedia('(max-width: 767px)').matches ? RAIN_MOBILE : RAIN_DESKTOP;
    const width = view.innerWidth;
    const lane = width / rain.count;
    const order = Array.from({ length: rain.count }, (_, i) => i).sort(() => Math.random() - 0.5);

    return order.map((slot, index) => {
      const size = rain.min + Math.random() * (rain.max - rain.min);
      const image = this.document.createElement('img');
      image.src = MATE_SRC;
      image.alt = '';
      image.className = 'preloader__mate';
      image.style.width = `${size}px`;
      image.style.left = `${(slot + 0.5) * lane - size / 2 + (Math.random() - 0.5) * lane * 0.6}px`;
      element.appendChild(image);
      return {
        image,
        size,
        delay: (index / rain.count) * SPREAD,
        turn: (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 80),
      };
    });
  }

  /**
   * Telón: el borde de arriba del beige baja hasta el fondo de la ventana y deja ver la página. Los
   * mates que quedan por debajo del borde siguen cayendo con él.
   */
  private async reveal(gsap: MotionKitGsap, duration: number, ease: string): Promise<void> {
    const element = this.element;
    if (!element || this.leaving) return;
    this.leaving = true;
    this.open();
    const height = this.document.defaultView?.innerHeight ?? 900;
    await gsap.fromTo(
      element,
      { '--preloader-y': `${-CURTAIN_LAG}px` },
      { '--preloader-y': `${height + 2}px`, duration, ease },
    );
    this.end();
  }

  /** Movimiento reducido: fundido de 300 ms. */
  private async fadeOut(): Promise<void> {
    const element = this.element;
    if (!element || this.leaving) return;
    this.leaving = true;
    this.open();
    element.classList.add('preloader--fade');
    await this.wait(0.3);
    this.end();
  }

  /** Quita la capa, devuelve el scroll y el foco a la página y recuerda que ya se vio. */
  private end(): void {
    this.element?.remove();
    this.element = null;
    this.document.removeEventListener('keydown', this.onKey);
    this.document.querySelector('app-root')?.removeAttribute('inert');
    this.open();
    this.motion.lockScroll(false);
    try {
      sessionStorage.setItem('preloader-visto', '1');
    } catch {
      // Sin sessionStorage (modo privado estricto): saldrá en cada carga, no pasa nada.
    }
    this.finish();
  }

  /** La página está lista: fuente cargada y evento load (primeras imágenes); como mucho, MAX_VISIBLE. */
  private pageReady(): Promise<void> {
    const view = this.document.defaultView;
    const loaded = new Promise<void>((resolve) => {
      if (this.document.readyState === 'complete') resolve();
      else view?.addEventListener('load', () => resolve(), { once: true });
    });
    const fonts = this.document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
    return Promise.race([
      Promise.all([loaded, fonts]).then(() => undefined),
      this.waitUntil(MAX_VISIBLE),
    ]);
  }

  /** Espera hasta que hayan pasado `seconds` desde que empezó a cargar la página. */
  private waitUntil(seconds: number): Promise<void> {
    const elapsed = (this.document.defaultView?.performance.now() ?? 0) / 1000;
    return this.wait(Math.max(0, seconds - elapsed));
  }

  private wait(seconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  }
}

type MotionKitGsap = Awaited<ReturnType<MotionService['load']>>['gsap'];
