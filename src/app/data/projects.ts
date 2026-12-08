import { RECETARIO } from './case-studies/recetario';
import { REGISTRO_PACIENTES } from './case-studies/registro-pacientes';
import { Project } from './models';

export const PROJECTS: Project[] = [
  {
    slug: 'registro-pacientes',
    name: 'Registro Federado de Pacientes',
    theme: 'teal',
    tags: ['Desarrollo Frontend', 'Salud · HL7 FHIR'],
    description:
      'Frontend de un registro de pacientes compartido entre comunidades autónomas: tablas súper vitaminadas y una red de nodos simulada para probarlo de verdad.',
    mockup: {
      src: 'images/registro-pacientes/mockup.png',
      alt: 'Gestión de pacientes del Registro Federado: listado con identificador, estado, comunidad de registro y fecha',
    },
    mobileMockup: { src: 'images/registro-pacientes/mockup-recto.png', width: 1560, height: 1200 },
    mobileSticker: { src: 'images/sobre-mi/empanada.png', width: 600, height: 600, rotate: 12 },
    sticker: {
      src: 'images/sticker-empanada.png',
      width: 407,
      height: 423,
      displayWidth: 204,
      top: -166,
      right: -12,
    },
    caseStudy: REGISTRO_PACIENTES,
  },
  {
    slug: 'recetario',
    name: 'Recetario',
    theme: 'dark',
    tags: ['Full stack', 'Arquitectura de datos'],
    description:
      'Una plataforma que convierte planillas sueltas en tablas validadas. Agregar una tabla nueva no requiere programar otra pantalla.',
    mockup: {
      src: 'images/recetario/mockup.png',
      alt: 'Tabla de ingredientes de ejemplo en Recetario, con filtros de búsqueda y columnas de código, descripción, categoría, unidad y proveedor',
    },
    // Sin artboard en Paper: usa su propia captura recta.
    mobileMockup: { src: 'images/recetario/hero.png', width: 2320, height: 1240 },
    mobileSticker: { src: 'images/sobre-mi/quebrada.png', width: 600, height: 600, rotate: 8 },
    sticker: {
      src: 'images/sticker-quebrada.png',
      width: 452,
      height: 452,
      displayWidth: 226,
      top: -134,
      right: -24,
    },
    caseStudy: RECETARIO,
  },
  {
    slug: 'bondi',
    name: 'Bondi',
    theme: 'orange',
    tags: ['Web app', 'Accesibilidad'],
    description:
      'Planificador de viajes en colectivo para Buenos Aires con modo de lectura fácil y alto contraste.',
    mockup: {
      src: 'images/mockup-bondi.png',
      alt: 'Pantalla de Bondi con las próximas líneas de colectivo en la parada Av. Corrientes 1500',
    },
    mobileMockup: { src: 'images/mockup-bondi-recto.png', width: 1560, height: 1200 },
    mobileSticker: { src: 'images/sticker-edificio.png', width: 440, height: 440, rotate: 8 },
    sticker: {
      src: 'images/sticker-edificio.png',
      width: 440,
      height: 440,
      displayWidth: 220,
      top: -168,
      right: 35,
    },
  },
];
