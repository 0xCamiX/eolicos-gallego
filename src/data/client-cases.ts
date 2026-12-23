/**
 * Casos por tipo de cliente, con fotos reales de instalaciones.
 * Los datos describen solo lo que se ve en cada foto. `city` y `testimonial`
 * se muestran únicamente cuando existen: agregarlos con autorización del cliente.
 */
export interface ClientCase {
  id: string;
  /** Tipo de cliente, texto del selector */
  segment: string;
  title: string;
  description: string;
  image: { src: string; alt: string; focus: string };
  roof: string;
  setup: string;
  city?: string;
  testimonial?: { quote: string; author: string };
  cta: string;
  whatsappTopic: string;
}

export const clientCases: ClientCase[] = [
  {
    id: 'hogares',
    segment: 'Hogares',
    title: 'Casas y condominios más frescos',
    description:
      'El extractor se integra a la teja y saca el aire caliente sin sumar a la cuenta de energía.',
    image: {
      src: '/images/installs/install-3.webp',
      alt: 'Extractor eólico instalado sobre un techo de teja de barro',
      focus: '85% 40%',
    },
    roof: 'Teja de barro',
    setup: 'En la parte alta del techo',
    cta: 'Cotizar para mi hogar',
    whatsappTopic: 'Extractores eólicos para mi hogar',
  },
  {
    id: 'bodegas',
    segment: 'Bodegas',
    title: 'Aire en movimiento en toda la bodega',
    description:
      'Varios equipos repartidos sobre la cubierta ventilan áreas grandes solo con el viento.',
    image: {
      src: '/images/installs/install-4.webp',
      alt: 'Fila de extractores eólicos sobre la cubierta de fibrocemento de una bodega',
      focus: '35% 60%',
    },
    roof: 'Fibrocemento',
    setup: 'Equipos en fila',
    cta: 'Cotizar para mi bodega',
    whatsappTopic: 'Extractores eólicos para mi bodega',
  },
  {
    id: 'empresas',
    segment: 'Empresas',
    title: 'Ventilación constante para tu operación',
    description:
      'Una línea de extractores renueva el aire durante la jornada, sin motores ni consumo eléctrico.',
    image: {
      src: '/images/installs/install-6.webp',
      alt: 'Cinco extractores eólicos en línea sobre una cubierta metálica',
      focus: '70% 60%',
    },
    roof: 'Teja metálica',
    setup: 'Cinco equipos en línea',
    cta: 'Cotizar para mi empresa',
    whatsappTopic: 'Extractores eólicos para mi empresa',
  },
];

export const clientBrands = [
  { src: '/images/brands/brand-1.webp', name: 'Sr. Wok' },
  { src: '/images/brands/brand-2.webp', name: 'Kimberly-Clark' },
  { src: '/images/brands/brand-3.webp', name: 'Industria de Alimentos Cárbel' },
  { src: '/images/brands/brand-4.webp', name: 'Carpas Mundial' },
  { src: '/images/brands/brand-5.webp', name: 'Papeles del Cauca' },
  { src: '/images/brands/brand-6.webp', name: 'CDA Calimax' },
];
