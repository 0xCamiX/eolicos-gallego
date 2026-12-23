/** Galería de instalaciones reales — imágenes en public/images. */
export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  /** Orientación para el layout de la galería */
  orientation: 'portrait' | 'landscape';
}

export const galleryItems: GalleryItem[] = [
  {
    src: '/images/products/extractor-1.webp',
    alt: 'Extractor eólico instalado sobre cubierta de fibrocemento en Cali',
    caption: 'Instalación residencial',
    orientation: 'portrait',
  },
  {
    src: '/images/products/extractor-3.webp',
    alt: 'Extractor eólico con vista panorámica de la ciudad y las montañas',
    caption: 'Cubierta industrial',
    orientation: 'landscape',
  },
  {
    src: '/images/products/extractor-6.webp',
    alt: 'Detalle del extractor eólico en aluminio con base instalada',
    caption: 'Acabado en aluminio pulido',
    orientation: 'portrait',
  },
  {
    src: '/images/products/extractor-5.webp',
    alt: 'Extractor eólico girando sobre techo con cielo despejado',
    caption: 'Extracción sin consumo eléctrico',
    orientation: 'landscape',
  },
  {
    src: '/images/products/extractor-7.webp',
    alt: 'Extractor eólico instalado en techo de vivienda',
    caption: 'Instalación en vivienda · 24"',
    orientation: 'portrait',
  },
  {
    src: '/images/products/extractor-4.webp',
    alt: 'Base y campana del extractor eólico selladas sobre teja',
    caption: 'Base sellada a la medida de tu teja',
    orientation: 'landscape',
  },
  {
    src: '/images/products/extractor-2.webp',
    alt: 'Extractor eólico con montañas al fondo',
    caption: 'Hecho para el clima del trópico',
    orientation: 'portrait',
  },
];
