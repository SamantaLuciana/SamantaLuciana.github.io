import { FileteadoPattern } from '../components/fileteado-card';

export type SkillTheme = 'pink' | 'teal' | 'orange';

export interface Skill {
  title: string;
  theme: SkillTheme;
  /** Fileteado de fondo y su posición dentro de la tarjeta. */
  pattern: FileteadoPattern;
  items: string[];
}

export const SKILLS: Skill[] = [
  {
    title: 'Frontend',
    theme: 'pink',
    pattern: { src: 'images/fileteado-1.svg', left: -8, top: -96 },
    items: ['Angular · TypeScript · JavaScript', 'HTML · CSS · Tailwind · Bootstrap', 'Accesibilidad (WCAG)'],
  },
  {
    title: 'Datos',
    theme: 'teal',
    pattern: { src: 'images/fileteado-2.svg', left: 0, top: 0 },
    items: ['SQL · Oracle · MongoDB', 'Mirth Connect · HL7', 'Modelado y consultas'],
  },
  {
    title: 'Backend',
    theme: 'orange',
    pattern: { src: 'images/fileteado-3.svg', left: -48, top: -17 },
    items: ['Java · Spring Boot · Node', 'REST · Swagger · Keycloak', 'Maven · Jenkins', 'Docker · WebLogic'],
  },
];
