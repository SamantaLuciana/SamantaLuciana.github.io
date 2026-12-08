import { Component } from '@angular/core';
import { ABOUT_CHAPTER_1 } from '../../data/about';
import { AboutChapter } from './about-chapter';
import { AboutCode } from './about-code';
import { AboutCulture } from './about-culture';
import { AboutCustoms } from './about-customs';
import { AboutFood } from './about-food';
import { AboutHero } from './about-hero';
import { AboutMadrid } from './about-madrid';
import { AboutMove } from './about-move';
import { AboutToday } from './about-today';
import { ChapterSubnav } from './chapter-subnav';

/**
 * Sobre mí — La historia. Las secciones van en el orden del artboard de Paper; el contacto del
 * final es el pie global de la web.
 */
@Component({
  selector: 'app-sobre-mi',
  imports: [
    AboutHero,
    AboutChapter,
    ChapterSubnav,
    AboutCulture,
    AboutFood,
    AboutCustoms,
    AboutMove,
    AboutMadrid,
    AboutCode,
    AboutToday,
  ],
  template: `
    <app-about-hero />
    <app-about-chapter [content]="chapter1" />
    <app-chapter-subnav [chips]="chapter1.chips" label="Temas del capítulo 01 (fijo)" />
    <app-about-culture />
    <app-about-food />
    <app-about-customs />
    <app-about-move />
    <app-about-madrid />
    <app-about-code />
    <app-about-today />
  `,
})
export class SobreMi {
  protected readonly chapter1 = ABOUT_CHAPTER_1;
}
