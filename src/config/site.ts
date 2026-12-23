/**
 * Eólicos Gallego — Configuración central del sitio.
 * Fuente de verdad de catálogo, precios y contacto.
 * Pensada para escalar a e-commerce: los productos ya tienen id,
 * precio, specs y assets; un futuro checkout consume este mismo modelo.
 */
export const siteConfig = {
  name: 'Eólicos Gallego',
  tagline: 'Ventilación 100% ecológica, fabricada en Cali',
  description:
    'Fabricantes de extractores eólicos y pintura térmica en Cali, Colombia. Ventilación 100% ecológica sin consumo de energía, con 1 año de garantía.',
  url: 'https://www.eolicosgallego.com',
  contact: {
    phone: '+57 317 752 5559',
    email: 'carlosgallego32@hotmail.es',
    address: 'Cali, Colombia',
    whatsapp: '573177525559',
  },
  taxRate: 0.19,
  navigation: [
    { title: 'Galería', href: '/#galeria' },
    { title: 'Estudio eólico', href: '/#estudio-eolico' },
    { title: 'Productos', href: '/#productos' },
    { title: 'Pintura', href: '/#pintura-termica' },
    { title: 'Especificaciones', href: '/#especificaciones' },
    { title: 'Clientes', href: '/#clientes' },
    { title: 'Cotizador', href: '/cotizador' },
    { title: 'Contacto', href: '/#contacto' },
  ],
  features: [
    {
      title: 'Ventilación 100% ecológica',
      description: 'Cero consumo de energía eléctrica',
    },
    {
      title: 'Fabricación local',
      description: 'Hecho en Cali con materiales resistentes',
    },
    {
      title: 'Garantía de 1 año',
      description: 'Alta durabilidad y confianza',
    },
    {
      title: 'Instalación sencilla',
      description: 'Rápida instalación en cubiertas',
    },
  ],
} as const;

export interface Extractor {
  id: number;
  size: number;
  name: string;
  planName: string;
  subtitle: string;
  description: string;
  /** Precio en COP sin IVA */
  price: number;
  /** Capacidad base de extracción (m³/h) */
  capBase: number;
  /** Cobertura aproximada por unidad (m²) */
  coverageM2: number;
  warranty: string;
  features: string[];
  recommended: boolean;
}

export const extractors: Extractor[] = [
  {
    id: 24,
    size: 24,
    name: 'Extractor Eólico 24"',
    planName: 'Hogar',
    subtitle: 'Para uso residencial',
    description:
      'Ideal para hogares, apartamentos y pequeños comercios. Bajo mantenimiento.',
    price: 830_000,
    capBase: 8_500,
    coverageM2: 30,
    warranty: '1 año de garantía',
    features: [
      'Fácil instalación',
      'Bajo mantenimiento',
      '100% ecológico',
      'Silencioso',
    ],
    recommended: false,
  },
  {
    id: 31,
    size: 31,
    name: 'Extractor Eólico 31"',
    planName: 'Bodegas',
    subtitle: 'Para uso industrial',
    description:
      'Uso estándar para bodegas, casas y áreas medianas. Alta eficiencia a viento bajo.',
    price: 930_000,
    capBase: 12_500,
    coverageM2: 40,
    warranty: '1 año de garantía',
    features: [
      'Alta capacidad de extracción',
      'Fabricación local',
      'Materiales resistentes',
      'Instalación profesional',
    ],
    recommended: true,
  },
  {
    id: 39,
    size: 39,
    name: 'Extractor Eólico 39"',
    planName: 'Empresarial',
    subtitle: 'Para grandes volúmenes',
    description:
      'Máxima capacidad para galpones, agroindustria y cubiertas de gran escala.',
    price: 1_450_000,
    capBase: 18_500,
    coverageM2: 50,
    warranty: '1 año de garantía',
    features: [
      'Soluciones a medida',
      'Asesoría personalizada',
      'Instalación a gran escala',
      'Soporte prioritario',
    ],
    recommended: false,
  },
];

export const paint = {
  id: 'pintura-termica',
  name: 'Pintura térmica para techo',
  subtitle: 'Tecnología de microesferas reflectivas',
  maxReductionC: 30,
  claim: 'Reduce hasta 30 °C la temperatura de tu techo',
  description:
    'Pintura reflectiva de alto desempeño que devuelve la radiación solar antes de que entre a tu recinto. Complemento perfecto del extractor eólico.',
  /** Precio en COP por cuñete */
  price: 450_000,
  coverageM2: 50,
  unitLabel: 'cuñete',
  features: [
    'Reduce hasta 30 °C en cubierta',
    'Cobertura de 50 m² por cuñete',
    'Aplicación con rodillo o aspersión',
    'Prolonga la vida útil del techo',
  ],
} as const;

/** Factores térmicos por material de teja (simulador del cotizador). */
export interface RoofMaterial {
  label: string;
  value: string;
  factor: number;
}

export const roofMaterials: RoofMaterial[] = [
  { label: 'Metálica Simple', value: 'metalica_simple', factor: 1.25 },
  { label: 'Galvanizada', value: 'galvanizada', factor: 1.2 },
  { label: 'UPVC', value: 'upvc', factor: 1.15 },
  { label: 'Fibrocemento', value: 'fibrocemento', factor: 1.1 },
  { label: 'Termoacústica Sandwich', value: 'sandwich', factor: 0.9 },
  { label: 'Standing Seam', value: 'standing', factor: 0.95 },
  { label: 'Barro', value: 'barro', factor: 1.0 },
  { label: 'Policarbonato', value: 'policarbonato', factor: 1.3 },
];

/** Renovaciones de aire por hora (ACH) según el uso del espacio. */
export interface SpaceUse {
  label: string;
  ach: number;
}

export const spaceUses: SpaceUse[] = [
  { label: 'Bodega', ach: 8 },
  { label: 'Taller Industrial', ach: 12 },
  { label: 'Cocina Industrial', ach: 25 },
  { label: 'Avícola', ach: 20 },
  { label: 'Porcícola', ach: 18 },
  { label: 'Oficina / Comercial', ach: 6 },
  { label: 'Gimnasio', ach: 15 },
  { label: 'Invernadero', ach: 30 },
  { label: 'Galpón / Almacén', ach: 10 },
];

export function getExtractorById(id: number): Extractor | undefined {
  return extractors.find(e => e.id === id);
}

export function formatPriceCOP(price: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function buildWhatsAppUrl(product: string): string {
  const message = encodeURIComponent(
    `Hola, estoy interesado en cotizar: ${product}. ¿Me pueden dar más información?`,
  );
  return `https://wa.me/${siteConfig.contact.whatsapp}?text=${message}`;
}
