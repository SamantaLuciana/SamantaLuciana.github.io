import { NgOptimizedImage } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import type { gsap } from 'gsap';
import { CODE } from '../../data/about-story';
import { DURATION, EASE, SCRUB } from '../../data/motion';
import { withThousands } from '../../data/work-hours';
import { MotionService } from '../../services/motion';

/** G5 · 2023. Columna con el año a la izquierda y línea de tiempo con los pasos a la derecha. */
@Component({
  selector: 'app-about-code',
  imports: [NgOptimizedImage],
  template: `
    <section id="capitulo-3">
      <div class="stage">
        <!-- Raíl: hasta dónde puede bajar la columna fija (sticky) sin pisar los contadores. -->
        <div class="rail">
          <div class="text">
            <div class="meta">
              <p class="label">{{ content.label }}</p>
              <p class="label">{{ content.tag }}</p>
            </div>
            <!-- aria-label: el lector de pantalla lee el año final, no la cuenta. -->
            <h2 [attr.aria-label]="content.year"><span class="year">{{ content.year }}</span></h2>
            <p class="intro">{{ content.intro }}</p>
          </div>
        </div>

        <dl class="stats">
          @for (stat of content.stats; track stat.label) {
            <div>
              <dd [attr.aria-label]="stat.value">
                <span
                  class="value"
                  [attr.data-count]="stat.count ?? null"
                  [attr.data-prefix]="stat.prefix ?? null"
                  [attr.data-spin]="stat.spin ? 'true' : null"
                  >{{ stat.value }}</span
                >
              </dd>
              <dt>{{ stat.label }}</dt>
            </div>
          }
        </dl>

        <div class="timeline">
          <div class="line" aria-hidden="true"><div class="progress"></div></div>
          <ol class="steps">
            @for (step of content.steps; track step.when) {
              <li [class]="'step ' + step.state">
                <span class="dot" aria-hidden="true"><span class="halo"></span></span>
                <div class="body">
                  <p class="label">{{ step.when }}</p>
                  <p class="step-title">{{ step.title }}</p>
                  @if (step.description) {
                    <p class="description">{{ step.description }}</p>
                  }
                  @if (step.capture; as capture) {
                    @if (capture.kind === 'code' && capture.code) {
                      <!-- Cada línea es un bloque y cada trozo, su color: así no hay saltos de línea en la plantilla. -->
                      <figure class="capture code editor">
                        <figcaption>{{ capture.label }}</figcaption>
                        <pre><code>@for (line of capture.code; track $index) {<span class="code-line">@for (token of line; track $index) {<span [class]="'token-' + (token.kind ?? 'plain')">{{ token.text }}</span>}</span>}</code></pre>
                      </figure>
                    } @else if (capture.kind === 'code') {
                      <div class="capture code">{{ capture.label }}</div>
                    } @else {
                      <div class="capture browser">
                        <div class="bar" aria-hidden="true"><span></span><span></span><span></span></div>
                        @if (capture.image; as image) {
                          <div class="shot">
                            <img [ngSrc]="image.src" [alt]="image.alt" [width]="image.width" [height]="image.height" />
                          </div>
                        } @else {
                          <p>{{ capture.label }}</p>
                        }
                      </div>
                    }
                  }
                </div>
              </li>
            }
          </ol>
        </div>
      </div>
    </section>
  `,
  styles: `
    section {
      overflow: clip;
      border-radius: var(--radius-xl);
      background: var(--color-brand-primary);
    }
    .stage {
      position: relative;
      max-width: var(--breakpoint-xl);
      height: 1240px;
      margin-inline: auto;
    }
    .rail {
      position: absolute;
      top: 0;
      bottom: 260px;
      left: var(--spacing-gutter);
      width: calc(560px * var(--stage-scale));
      padding-top: 120px;
    }
    /* Columna fija mientras pasa la sección (coreografía G5). */
    .text {
      position: sticky;
      top: 120px;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
    }
    /* Animada, la sección entera se fija con un pin de GSAP: el sticky se apaga para que no
       empuje la columna mientras la sección está fija. */
    :host(.animated) .text {
      position: static;
    }
    .stats .value {
      display: inline-block;
    }
    .meta {
      display: flex;
      gap: var(--spacing-6);
    }
    h2 {
      margin: 0;
      font-size: clamp(var(--text-heading-xl), 15.3vw, var(--text-display-xl));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-display);
      line-height: var(--leading-display);
    }
    .intro {
      margin: 0;
      font-size: var(--text-lead);
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-body);
      line-height: var(--leading-snug);
    }
    .stats {
      position: absolute;
      bottom: 96px;
      left: var(--spacing-gutter);
      display: flex;
      gap: calc(var(--spacing-12) * var(--stage-scale));
      width: calc(560px * var(--stage-scale));
      margin: 0;
    }
    .stats div {
      display: flex;
      flex-direction: column-reverse;
      gap: 4px;
    }
    .stats dd {
      margin: 0;
      font-size: calc(var(--text-heading-md) * var(--stage-scale));
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: var(--leading-heading);
    }
    .stats dt {
      font-size: var(--text-label);
      line-height: 18px;
    }
    .timeline {
      position: absolute;
      top: 120px;
      left: calc(740px * var(--stage-scale));
      width: calc(644px * var(--stage-scale));
      height: 1000px;
    }
    .line {
      position: absolute;
      top: 8px;
      left: 7px;
      width: 2px;
      /* 890px en el diseño; con la columna más estrecha el texto ocupa más y la línea lo acompaña. */
      height: calc(890px + 220px * (1 - var(--stage-scale)));
      background: color-mix(in srgb, var(--color-bg-inverse) 20%, transparent);
    }
    .progress {
      width: 2px;
      height: 470px;
      background: var(--color-bg-inverse);
    }
    .steps {
      position: absolute;
      inset: 0 0 auto;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-12);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .step {
      display: flex;
      gap: var(--spacing-8);
    }
    .step.next {
      opacity: 0.6;
    }
    .dot {
      flex-shrink: 0;
      box-sizing: border-box;
      width: 16px;
      height: 16px;
      margin-top: 2px;
      border-radius: var(--radius-full);
      background: var(--color-bg-inverse);
    }
    .current .dot {
      margin-top: 0;
      box-shadow: 0 0 0 6px color-mix(in srgb, var(--color-bg-inverse) 20%, transparent);
    }
    .next .dot {
      border: 2px solid var(--color-border-default);
      background: transparent;
    }
    .dot {
      position: relative;
    }
    /* Halo que "late" al activarse un paso (lo anima GSAP: crece y se desvanece). */
    .halo {
      position: absolute;
      inset: -2px;
      border-radius: var(--radius-full);
      background: var(--color-bg-inverse);
      opacity: 0;
      pointer-events: none;
    }
    /* Con la coreografía activa, el estado de cada paso lo decide el scroll (clase is-on) y no el
       diseño estático: todos empiezan apagados y se encienden al cruzar el 60% de la pantalla. */
    :host(.animated) .step {
      opacity: 0.6;
      transition: opacity 0.4s ease;
    }
    :host(.animated) .step.is-on {
      opacity: 1;
    }
    :host(.animated) .dot {
      margin-top: 2px;
      border: 2px solid var(--color-border-default);
      background: transparent;
      box-shadow: none;
      transition:
        background 0.3s ease,
        border-color 0.3s ease;
    }
    :host(.animated) .is-on .dot {
      border-color: var(--color-bg-inverse);
      background: var(--color-bg-inverse);
    }
    :host(.animated) .step-title {
      font-size: var(--text-lead);
      line-height: 32px;
      transition:
        font-size 0.4s ease,
        line-height 0.4s ease;
    }
    :host(.animated) .is-on .step-title {
      font-size: var(--text-heading-sm);
      line-height: 44px;
    }
    .body {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--spacing-3);
    }
    .step-title {
      margin: 0;
      font-size: var(--text-lead);
      font-weight: var(--font-weight-bold);
      letter-spacing: var(--tracking-heading);
      line-height: 32px;
    }
    .current .step-title {
      font-size: var(--text-heading-sm);
      line-height: var(--leading-heading);
    }
    .description {
      margin: 0;
      font-size: var(--text-body-sm);
      line-height: var(--leading-body);
    }
    .capture {
      font-size: 11px;
      font-weight: var(--font-weight-medium);
      letter-spacing: var(--tracking-caps);
      line-height: 14px;
      text-transform: uppercase;
    }
    .capture.code {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 200px;
      margin-top: var(--spacing-2);
      border-radius: var(--radius-sm);
      background: var(--color-bg-code);
      color: var(--color-text-inverse-tertiary);
    }
    /* Editor de código: la etiqueta arriba, como el nombre de un archivo, y el código debajo. */
    .capture.editor {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;
      gap: var(--spacing-4);
      padding: 20px var(--spacing-6);
      margin-inline: 0;
      margin-bottom: 0;
    }
    .editor pre {
      margin: 0;
      overflow-x: auto;
      color: var(--color-text-inverse);
      font-family: 'DM Mono', ui-monospace, monospace;
      font-size: var(--text-label);
      font-weight: var(--font-weight-regular);
      letter-spacing: normal;
      line-height: 1.6;
      text-transform: none;
    }
    .editor .code-line {
      display: block;
      white-space: pre;
    }
    .token-comment {
      color: var(--color-text-inverse-tertiary);
    }
    .token-tag {
      color: var(--color-brand-primary);
    }
    .token-string {
      color: var(--color-brand-secondary);
    }
    .token-function {
      color: var(--color-brand-tertiary);
    }
    .capture.browser {
      display: flex;
      flex-direction: column;
      height: 220px;
      overflow: clip;
      border-radius: var(--radius-sm);
      background: var(--color-bg-surface);
      box-shadow: 0 24px 48px rgb(40 40 40 / 0.15);
      color: var(--color-text-secondary);
    }
    /* Captura real a un tamaño legible (780px de ancho, como las capturas del móvil), recortada
       desde arriba a la izquierda: el logo, la ruta y el título de la pantalla. Encogida entera
       al ancho del recuadro no se leería. */
    .browser .shot {
      flex: 1;
      min-height: 0;
      overflow: clip;
    }
    /* Sin esto, la captura de 780px ensancharía la columna del paso y el texto se saldría: en una fila
       flexible un elemento no encoge por debajo de su contenido salvo con min-width: 0. */
    .body {
      min-width: 0;
    }
    .browser .shot img {
      display: block;
      width: 780px;
      max-width: none;
      height: auto;
    }
    .browser .bar {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding-inline: var(--spacing-3);
      background: var(--color-bg-subtle);
    }
    .browser .bar span {
      width: 8px;
      height: 8px;
      border-radius: var(--radius-full);
    }
    .browser .bar span:nth-child(1) {
      background: var(--color-brand-primary);
    }
    .browser .bar span:nth-child(2) {
      background: var(--color-brand-tertiary);
    }
    .browser .bar span:nth-child(3) {
      background: var(--color-brand-secondary);
    }
    .browser p {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: center;
      margin: 0;
      text-align: center;
    }

    /* Móvil (Paper, «Sobre mí — Móvil» · G5): año, bajada, línea de tiempo y contadores, en
       columna y sin pin. En el HTML los contadores van antes que la línea de tiempo: order. */
    @media (max-width: 1023px) {
      .stage {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-8);
        max-width: 640px;
        height: auto;
        padding: var(--spacing-16) var(--spacing-gutter) var(--spacing-12);
      }
      .rail,
      .stats,
      .timeline {
        position: static;
      }
      .rail {
        width: auto;
        padding-top: 0;
      }
      .text {
        position: static;
        gap: var(--spacing-8);
      }
      .meta {
        gap: var(--spacing-4);
      }
      h2 {
        font-size: var(--text-display-sm);
      }
      .intro {
        font-size: var(--text-body-lg);
        font-weight: var(--font-weight-medium);
        line-height: var(--leading-snug);
      }
      .timeline {
        order: 2;
        position: relative;
        top: auto;
        left: auto;
        width: auto;
        height: auto;
      }
      .line {
        bottom: 24px;
        height: auto;
      }
      .steps {
        position: static;
        gap: 28px;
      }
      .step {
        gap: var(--spacing-4);
      }
      .body {
        gap: var(--spacing-2);
      }
      .step .label {
        font-size: var(--text-caption);
        line-height: 16px;
      }
      .step-title,
      :host(.animated) .step-title {
        font-size: var(--text-body-lg);
        line-height: 24px;
      }
      .current .step-title,
      :host(.animated) .is-on .step-title {
        font-size: var(--text-lead);
        line-height: 32px;
      }
      .capture.code,
      .capture.browser {
        height: 150px;
      }
      .capture.editor {
        gap: var(--spacing-3);
        padding: var(--spacing-4);
      }
      .editor pre {
        font-size: 12px;
        line-height: 1.5;
      }
      .stats {
        order: 3;
        justify-content: space-between;
        gap: var(--spacing-4);
        width: auto;
        padding-top: var(--spacing-6);
        border-top: 1px solid rgb(40 40 40 / 0.25);
      }
      /* Como en Paper móvil: la cifra arriba y la etiqueta debajo. */
      .stats div {
        flex-direction: column;
      }
      .stats dd {
        font-size: var(--text-heading-sm);
        line-height: 48px;
      }
      .stats dt {
        font-size: var(--text-caption);
        line-height: 16px;
      }
    }
  `,
})
export class AboutCode {
  private readonly motion = inject(MotionService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly content = CODE;

  private context?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => void this.animate());
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.context?.revert();
    });
  }

  /**
   * Coreografía de 2023 (bloque G5):
   * - La sección se fija (pin de +150%) para que la columna del año no se mueva mientras pasa
   *   la línea de tiempo (decisión de Sami); al aparecer, el año cuenta de 2017 a 2023.
   * - Durante el pin, la línea de progreso crece de arriba abajo (scaleY, nunca height).
   * - Cada paso se enciende cuando la línea llega a su punto: punto relleno con halo que late,
   *   opacidad 1, título más grande y la captura entra desde la izquierda. Al volver, se apaga.
   * - Contadores 0 → 2.400 y 0 → 3 (separador de miles es-ES); el ∞ da una vuelta.
   */
  private async animate(): Promise<void> {
    if (this.motion.reducedMotion) return;
    const { gsap, ScrollTrigger } = await this.motion.load();
    if (this.destroyed) return;

    const root = this.host;
    const section = root.querySelector<HTMLElement>('section');
    const line = root.querySelector<HTMLElement>('.line');
    const timeline = root.querySelector<HTMLElement>('.timeline');
    const progress = root.querySelector<HTMLElement>('.progress');
    const year = root.querySelector<HTMLElement>('.year');
    const statsList = root.querySelector<HTMLElement>('.stats');
    const steps = [...root.querySelectorAll<HTMLElement>('.step')];
    const values = [...root.querySelectorAll<HTMLElement>('.stats .value')];

    this.context = gsap.context(() => {
      root.classList.add('animated');

      if (year) {
        const counter = { value: this.content.countFrom };
        const target = Number(this.content.year);
        year.textContent = String(counter.value);
        gsap.to(counter, {
          value: target,
          duration: 0.8,
          ease: EASE.out,
          snap: { value: 1 },
          onUpdate: () => (year.textContent = String(counter.value)),
          scrollTrigger: { trigger: year, start: 'top 80%', once: true },
        });
      }

      // Hasta dónde tiene que llegar la línea para encender cada paso (0 = arriba, 1 = abajo).
      // El último punto queda por debajo del final de la línea: se enciende justo antes de soltar.
      const reach = steps.map((step) => Math.min((step.offsetTop + 12) / (line?.offsetHeight || 1), 0.96));
      const lights = steps.map((step) => {
        const halo = step.querySelector('.halo');
        const capture = step.querySelector('.capture');
        const light = gsap.timeline({ paused: true });
        light.fromTo(halo, { scale: 1, opacity: 0.5 }, { scale: 1.8, opacity: 0, duration: DURATION.base, ease: EASE.out }, 0);
        if (capture) {
          light.fromTo(
            capture,
            { clipPath: 'inset(0% 100% 0% 0%)', y: 40 },
            { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: DURATION.slow, ease: EASE.reveal },
            0,
          );
        }
        return light;
      });

      // Los pasos se encienden según el avance de la línea (ya suavizado por el scrub), así nunca
      // se adelantan a ella.
      const sync = (done: number) =>
        steps.forEach((step, i) => {
          const on = done >= reach[i];
          if (on === step.classList.contains('is-on')) return;
          step.classList.toggle('is-on', on);
          if (on) lights[i].restart();
          else lights[i].reverse();
        });

      // Contadores: empiezan en cuanto asoman (si esperasen más, se verían quietos marcando 0).
      const count = (pinned: HTMLElement | null) =>
        values.forEach((value) => {
          // pinnedContainer: en escritorio los contadores están dentro de la sección fija; sin esto,
          // contarían durante el pin, cuando todavía no se ven.
          const once = { trigger: statsList, start: 'top bottom', once: true, pinnedContainer: pinned ?? undefined };
          if (value.dataset['count']) {
            const target = Number(value.dataset['count']);
            const prefix = value.dataset['prefix'] ?? '';
            const counter = { value: 0 };
            value.textContent = prefix + '0';
            gsap.to(counter, {
              value: target,
              duration: 1.6,
              ease: 'power2.out',
              // Punto de miles siempre: Intl en es-ES escribe "5800" (solo separa desde 10.000).
              onUpdate: () => (value.textContent = prefix + withThousands(Math.round(counter.value))),
              scrollTrigger: once,
            });
          } else if (value.dataset['spin']) {
            gsap.fromTo(value, { rotation: 0 }, { rotation: 360, duration: DURATION.slow, ease: EASE.out, scrollTrigger: once });
          }
        });

      // Los pasos siguen a la línea. El aviso se conecta después de crear el tween: con la página ya
      // bajada, ScrollTrigger lo renderiza al crearlo, y un onUpdate declarado dentro se dispararía
      // antes de que exista la variable. Por lo mismo, se sincroniza una vez a mano.
      const follow = (grow: ReturnType<typeof gsap.to>) => {
        grow.eventCallback('onUpdate', () => sync(grow.progress()));
        sync(grow.progress());
      };

      gsap.set(progress, { height: '100%', scaleY: 0, transformOrigin: 'top center' });
      const media = gsap.matchMedia();

      // Escritorio: la sección se fija y la línea crece mientras dura el pin.
      media.add('(min-width: 1024px)', () => {
        follow(
          gsap.to(progress, {
            scaleY: 1,
            ease: EASE.scrub,
            scrollTrigger: { trigger: section, start: 'top top', end: '+=150%', pin: true, scrub: SCRUB.pin },
          }),
        );
        count(section);
        // Los triggers de las secciones de abajo se calcularon sin este pin: se recalculan.
        ScrollTrigger.refresh();
      });

      // Tablet y móvil, sin pin (nota «Adaptación móvil»): la línea crece mientras la línea de
      // tiempo cruza el 60% de la pantalla.
      media.add('(max-width: 1023px)', () => {
        follow(
          gsap.to(progress, {
            scaleY: 1,
            ease: EASE.scrub,
            scrollTrigger: { trigger: timeline, start: 'top 60%', end: 'bottom 60%', scrub: true },
          }),
        );
        count(null);
      });

      return () => root.classList.remove('animated');
    }, root);
  }
}
