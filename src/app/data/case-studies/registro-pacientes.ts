import { CaseStudy } from '../models';

export const REGISTRO_PACIENTES: CaseStudy = {
  tagline:
    'Un registro compartido entre comunidades autónomas: el dato clínico se queda en su origen y el registro sabe a quién preguntar.',
  facts: [
    { label: 'Rol', value: 'Frontend' },
    { label: 'Año', value: '2024 – 2025' },
    { label: 'Equipo', value: 'Equipo amplio' },
    { label: 'Stack', value: 'Angular · Spring Boot · PostgreSQL · HL7 FHIR' },
  ],
  hero: {
    image: {
      src: 'images/registro-pacientes/hero.png',
      alt: 'Gestión de pacientes del Registro Federado: listado con identificador de paciente, estado activo o inactivo, comunidad de registro y fecha',
      width: 1160,
      height: 620,
    },
    sticker: {
      src: 'images/sticker-empanada.png',
      width: 407,
      height: 423,
      displayWidth: 269,
      top: -180,
      right: -154,
    },
  },
  summary: {
    statement:
      'Cada comunidad autónoma guarda la historia clínica de sus pacientes. El registro central no la copia: sabe en qué comunidades está cada paciente y coordina la red para que la información llegue a quien la necesita.',
    challenge: {
      title: 'El reto',
      text: 'Diecinueve sistemas autonómicos distintos tenían que avisarse de altas, cambios y fallecimientos, y consultarse datos clínicos entre sí, sin centralizar datos personales que no hacen falta.',
    },
    solution: {
      title: 'La solución',
      text: 'Un nodo central que solo guarda índices de presencia (qué comunidad tiene datos de qué paciente), genera las notificaciones para cada comunidad y reenvía en paralelo las consultas HL7 FHIR, devolviendo las respuestas una a una.',
    },
  },
  captures: {
    titleLines: ['Así quedó', 'en la mesa.'],
    intro:
      'Pantallas reales con datos ficticios. Las comunidades autónomas se simulan dentro de la propia aplicación. El sistema original es privado.',
    images: [
      {
        src: 'images/registro-pacientes/captura-notificaciones.png',
        alt: 'Listado de notificaciones de la comunidad de Galicia, con altas de pacientes y modificaciones en estado consumida, una notificación manual registrada y otra cancelada',
        width: 844,
        height: 620,
      },
      {
        src: 'images/registro-pacientes/captura-indices.png',
        alt: 'Índices de presencia: cada paciente aparece en su comunidad de registro y en las demás comunidades donde tiene información',
        width: 844,
        height: 620,
      },
      {
        src: 'images/registro-pacientes/captura-broadcast.png',
        alt: 'Swagger ejecutando una consulta broadcast: la Comunidad de Madrid pregunta a Cataluña y el nodo simulado responde con un Bundle FHIR que contiene un paciente',
        width: 844,
        height: 620,
      },
      {
        src: 'images/registro-pacientes/captura-nodos.png',
        alt: 'Gestión de nodos: las comunidades autónomas de la red, todas en estado activo según la comprobación periódica contra el simulador',
        width: 844,
        height: 620,
      },
    ],
    blocks: [
      {
        kind: 'text',
        title: 'Descripción',
        align: 'end',
        paragraphs: [
          'Una aplicación de gestión para el nodo central de una red federada de pacientes: pacientes, índices de presencia, notificaciones entre comunidades, documentos compartidos y administración de usuarios, roles y permisos.',
          'Trabajé en el frontend en Angular, dentro de un equipo amplio: las pantallas de gestión y los componentes compartidos, como la tabla genérica con filtros, ordenación, paginación y exportación a PDF y CSV.',
          'Para enseñarlo en el portfolio preparé una versión que arranca en local sin ninguna dependencia privada: Spring Boot, PostgreSQL en Docker, datos ficticios y un simulador de las comunidades autónomas.',
        ],
      },
      { kind: 'video', label: 'Vídeo de demostración del Registro Federado de Pacientes' },
      {
        kind: 'text',
        title: 'La red, simulada',
        align: 'start',
        paragraphs: [
          'En local no hay comunidades reales, así que la propia API incluye un simulador que responde como lo haría cada una: consultas FHIR, avisos urgentes, comprobación de estado y tokens de acceso. Cuando una comunidad da de alta a un paciente, el registro genera sola una notificación para cada una de las demás y avisa a las urgentes en cuanto los datos quedan guardados. Conectar las comunidades reales sería cambiar una URL.',
        ],
      },
    ],
  },
  recipe: {
    eyebrow: 'El proceso',
    title: 'La receta.',
    intro: 'Cuatro pasos por los que pasa un paciente en la red. Como el repulgue: cada uno a su tiempo.',
    sticker: {
      src: 'images/registro-pacientes/sticker-futbolista.png',
      width: 484,
      height: 484,
      displayWidth: 242,
      top: -61,
      right: 404,
    },
    steps: [
      {
        title: 'Alta en su comunidad',
        text: 'La comunidad envía el alta al registro. Se valida el mensaje contra su JSON Schema y el identificador del paciente.',
      },
      {
        title: 'Índice de presencia',
        text: 'El registro anota que esa comunidad tiene datos del paciente. No guarda nombre ni historia clínica: solo dónde está.',
      },
      {
        title: 'Aviso a la red',
        text: 'Se genera una notificación para cada comunidad disponible. Las urgentes se avisan después de confirmar los datos en base de datos.',
      },
      {
        title: 'Consulta a todas',
        text: 'Cuando una comunidad necesita datos clínicos, el registro pregunta en paralelo a las demás con HL7 FHIR y le devuelve las respuestas de una en una.',
      },
    ],
    highlight: {
      label: 'Detalle técnico',
      text: 'Una consulta FHIR de Madrid, reenviada a Cataluña, y lo que responde el nodo simulado.',
    },
    code: `# Madrid pregunta por un paciente; la consulta se dirige a Cataluña
curl -H "code_agent: ES-MD" -H "nodos: ES-CT" \\
     -H "id_transaccion: $TX" -H "id_peticion: \${TX}_1" \\
  "/api/consulta?consultafhir=Patient?identifier9F2A4C1EDEMOHOSSAZ000001"

# Respuesta (extracto) · nodo_consultado: ES-CT
{
  "resourceType": "Bundle",
  "type": "searchset",
  "total": 1,
  "entry": [{ "resource": {
    "resourceType": "Patient",
    "name": [{ "family": "Paciente Simulado", "given": ["ES-CT"] }]
  }}]
}`,
  },
  results: {
    eyebrow: 'Resultados',
    title: 'Salió del horno así.',
    intro: 'La versión de demostración, lista para probar en local.',
    metrics: [
      {
        value: '19',
        label: 'comunidades y ciudades autónomas simuladas, que responden a consultas, avisos y comprobaciones de estado.',
        theme: 'teal',
      },
      {
        value: 'FHIR R4',
        label: 'el estándar HL7 con el que se consultan las comunidades entre sí.',
        theme: 'pink',
      },
      {
        value: '0',
        label: 'dependencias privadas: arranca con Docker, datos ficticios y usuarios de demostración.',
        theme: 'orange',
      },
    ],
  },
};
