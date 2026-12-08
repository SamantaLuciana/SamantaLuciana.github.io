import { Directive, ElementRef, inject } from '@angular/core';

/**
 * Origen de la burbuja de hover (Paper, «Sistema · Componentes» → «Estados · hover y pressed»).
 * Fija en el elemento --x y --y (donde entra o sale el puntero) y --d (el diámetro: el doble de
 * la diagonal, para cubrirlo desde cualquier esquina). El dibujo y la animación son de CSS.
 */
@Directive({
  selector: '[appBubble]',
  host: {
    '(pointerenter)': 'fromPointer($event)',
    '(pointerleave)': 'fromPointer($event)',
    '(focus)': 'fromCenter()',
  },
})
export class Bubble {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Entra o sale el ratón: la burbuja nace o se va por ese punto. */
  protected fromPointer(event: PointerEvent): void {
    // En táctil no hay hover, así que no hay burbuja (spec 003, R7).
    if (event.pointerType === 'touch') return;
    const box = this.element.getBoundingClientRect();
    this.set(event.clientX - box.left, event.clientY - box.top, box);
  }

  /** Con el teclado, la burbuja nace desde el centro. */
  protected fromCenter(): void {
    const box = this.element.getBoundingClientRect();
    this.set(box.width / 2, box.height / 2, box);
  }

  private set(x: number, y: number, box: DOMRect): void {
    const style = this.element.style;
    style.setProperty('--x', `${x}px`);
    style.setProperty('--y', `${y}px`);
    style.setProperty('--d', `${Math.hypot(box.width, box.height) * 2}px`);
  }
}
