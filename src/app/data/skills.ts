export type SkillTheme = 'pink' | 'teal' | 'orange';

export interface Skill {
  title: string;
  theme: SkillTheme;
  /** Variante del fileteado de fondo (images/fileteado-N.svg). */
  pattern: string;
  /** Posición del fileteado dentro de la tarjeta, en px. */
  patternOffset: { left: number; top: number };
  items: string[];
}

export const SKILLS: Skill[] = [
  {
    title: 'Frontend',
    theme: 'pink',
    pattern: 'images/fileteado-1.svg',
    patternOffset: { left: -8, top: -96 },
    items: ['Angular · TypeScript · JavaScript', 'HTML · CSS · Tailwind · Bootstrap', 'Accesibilidad (WCAG)'],
  },
  {
    title: 'Datos',
    theme: 'teal',
    pattern: 'images/fileteado-2.svg',
    patternOffset: { left: 0, top: 0 },
    items: ['SQL · Oracle · MongoDB', 'Mirth Connect · HL7', 'Modelado y consultas'],
  },
  {
    title: 'Backend',
    theme: 'orange',
    pattern: 'images/fileteado-3.svg',
    patternOffset: { left: -48, top: -17 },
    items: ['Java · Spring Boot · Node', 'REST · Swagger · Keycloak', 'Maven · Jenkins', 'Docker · WebLogic'],
  },
];
