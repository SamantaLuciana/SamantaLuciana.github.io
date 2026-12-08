/** Datos de contacto y enlaces del sitio, en un único lugar. */
export const SITE: {
  email: string;
  linkedin: string;
  github: string;
  /** Ruta del CV en PDF dentro de public/. Sin CV (null), el botón «Descargar CV» no se muestra. */
  cv: string | null;
} = {
  email: 'samanta.luciana@hotmail.com',
  linkedin: 'https://www.linkedin.com/in/samanta-luciana-dallesso',
  github: 'https://github.com/SamantaLuciana',
  // Cuando esté el PDF: copiarlo a public/cv-samanta-dallesso.pdf y poner aquí '/cv-samanta-dallesso.pdf'.
  cv: null,
};
