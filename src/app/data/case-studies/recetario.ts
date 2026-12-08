import { CaseStudy } from '../models';

export const RECETARIO: CaseStudy = {
  tagline: 'Un solo motor para cerca de 280 tablas, definidas con JSON en lugar de código.',
  facts: [
    { label: 'Rol', value: 'Full stack + despliegue' },
    { label: 'Año', value: '2026' },
    { label: 'Equipo', value: 'Proyecto individual' },
    { label: 'Stack', value: 'Angular · Spring Boot · MongoDB' },
  ],
  hero: {
    image: {
      src: 'images/recetario/hero.png',
      alt: 'Tabla de ingredientes de ejemplo en Recetario, con el menú de tablas, filtros de búsqueda y columnas de código, descripción, categoría, unidad, proveedor, precio y validación',
      width: 1160,
      height: 620,
    },
    sticker: {
      src: 'images/sticker-quebrada.png',
      width: 452,
      height: 452,
      displayWidth: 269,
      top: -180,
      right: -154,
    },
  },
  summary: {
    statement:
      'La configuración de un sistema vivía en planillas hechas a mano. Construí una plataforma para consultarla, editarla y validarla en un solo lugar.',
    challenge: {
      title: 'El reto',
      text: 'Cerca de 280 tablas, cada una con sus columnas y relaciones. Programar una pantalla para cada una no era viable.',
    },
    solution: {
      title: 'La solución',
      text: 'Un motor genérico: cada tabla se describe en un JSON, y a partir de ahí funcionan sus listados, formularios, validaciones e importación desde Excel.',
    },
  },
  captures: {
    titleLines: ['Así quedó', 'en la mesa.'],
    intro:
      'Pantallas reales con datos de ejemplo. La definición de la tabla es una recreación. El sistema original es privado.',
    images: [
      {
        src: 'images/recetario/captura-importar.png',
        alt: 'Resultado de validar un Excel antes de importarlo: 3 registros nuevos, 2 actualizados, 2 sin cambios, 2 errores y 1 aviso',
        width: 844,
        height: 620,
      },
      {
        src: 'images/recetario/captura-seguimiento.png',
        alt: 'Seguimiento de validación: avance global, tablas nuevas, en progreso y completadas, y el progreso de cada tabla',
        width: 844,
        height: 620,
      },
      {
        src: 'images/recetario/captura-formulario.png',
        alt: 'Formulario para crear un registro de ingredientes, con campos obligatorios, listas de otras tablas y observaciones',
        width: 844,
        height: 620,
      },
      {
        src: 'images/recetario/captura-definicion.png',
        alt: 'Definición de una tabla de ejemplo en JSON junto a sus campos: clave, obligatorio y relación',
        width: 844,
        height: 620,
      },
    ],
    blocks: [
      {
        kind: 'text',
        title: 'Importar sin miedo',
        align: 'end',
        paragraphs: [
          'Quien mantiene los datos sigue trabajando con Excel, así que la importación tenía que ser segura. Primero una vista previa clasifica cada fila como nueva, con cambios, sin cambios o con error. Nada se guarda hasta confirmar.',
          'Al confirmar, el servidor vuelve a evaluar los datos: nunca da por buena la clasificación que le devuelve el navegador.',
          'Los archivos grandes se analizan en segundo plano, con el progreso a la vista.',
        ],
      },
      { kind: 'video', label: 'Vídeo de demostración de Recetario' },
      {
        kind: 'text',
        title: 'Datos que se pueden validar',
        align: 'start',
        paragraphs: [
          'Las tablas se relacionan entre sí. Al validar un lote, los registros con una referencia que no se puede resolver quedan fuera y el sistema explica por qué, mientras el resto sigue adelante. Revisar doscientos registros no se bloquea por culpa de uno.',
        ],
      },
    ],
  },
  recipe: {
    eyebrow: 'El proceso',
    title: 'La receta.',
    intro:
      'Cuatro pasos para que cada tabla nueva sea escribir una receta, no programar otra pantalla.',
    sticker: {
      src: 'images/sticker-mate.png',
      width: 712,
      height: 712,
      displayWidth: 242,
      top: -61,
      right: 404,
    },
    steps: [
      {
        title: 'Leer las planillas',
        text: 'Los archivos exportados conservan las columnas de los Excel originales, para que el equipo siga reconociéndolos.',
      },
      {
        title: 'Escribir el recetario',
        text: 'Cada tabla define en JSON sus campos, claves y relaciones.',
      },
      {
        title: 'Amasar el motor',
        text: 'Cuatro colecciones de MongoDB sostienen todas las tablas, con filtros y orden que se arman en tiempo real.',
      },
      {
        title: 'Probar antes de servir',
        text: 'Al importar, una vista previa muestra qué pasará con cada fila, y nada se guarda hasta confirmar.',
      },
    ],
    highlight: {
      label: 'Detalle técnico',
      text: 'Una tabla nueva es un JSON nuevo. Ni una clase más en el backend.',
    },
    code: `// Definición de ejemplo de una tabla
{
  "id": "ingredientes",
  "grupo": "despensa",
  "campos": [
    { "id": "codigo", "clave": true, "filtrable": true },
    { "id": "nombre", "obligatorio": true },
    { "id": "categoria", "referencia": "categorias" }
  ]
}`,
  },
  results: {
    eyebrow: 'Resultados',
    title: 'Salió del horno así.',
    intro: 'Datos de cómo está construido el sistema.',
    metrics: [
      {
        value: '~280',
        label: 'tablas definidas con JSON.',
        theme: 'teal',
      },
      {
        value: '0',
        label: 'clases Java nuevas por cada tabla.',
        theme: 'pink',
      },
      {
        value: '4',
        label: 'colecciones de MongoDB para todo el sistema.',
        theme: 'orange',
      },
    ],
  },
};
