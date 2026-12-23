# Eólicos Gallego — Sitio web v2

Rediseño de [eolicosgallego.com](https://www.eolicosgallego.com): landing tipo
galería enfocada en producto (extractores eólicos y pintura térmica), con
animaciones de scroll y la identidad de marca original (verde esmeralda,
logotipo de turbina, Inter).

## Stack

- **[Astro 5](https://astro.build)** — generación estática, islands architecture
- **React 19** — islas interactivas (`client:load` / `client:visible`)
- **Tailwind CSS 4** — tokens de diseño en `src/styles/global.css`
- **shadcn/ui** — componentes base (`src/components/ui`)
- **GSAP + ScrollTrigger** — hero animado, galería pinned, contadores y reveals
- **Bun** — runtime y gestor de paquetes
- **Biome** — lint + format

## Comandos

```bash
bun install        # instalar dependencias
bun run dev        # servidor de desarrollo (http://localhost:4321)
bun run build      # build de producción (dist/)
bun run preview    # previsualizar el build
bun run check      # astro check (tipos)
bun run lint       # biome
bun scripts/optimize-images.ts  # regenerar public/images desde brand-assets/
```

## Arquitectura

```
src/
  config/site.ts        # Fuente de verdad: catálogo, precios, contacto, navegación
  data/                 # Datos de galería y testimonios
  styles/global.css     # Tokens de marca (shadcn + brand-*)
  layouts/Layout.astro  # SEO, OG, JSON-LD, fuentes
  components/
    ui/                 # shadcn/ui
    sections/           # Secciones de la landing (Astro estático + islas React)
    Navbar.tsx          # Isla: navbar fija con menú móvil (Sheet)
    RevealController.tsx# Isla: anima [data-reveal] del contenido estático
  pages/index.astro
public/images/          # WebP optimizados (generados por scripts/optimize-images.ts)
brand-assets/           # Originales de marca (fotos, logo, referencia)
```

### Patrones

- Las secciones estáticas se renderizan en el servidor (cero JS) y se animan
  con `data-reveal` desde `RevealController`.
- Las islas GSAP usan `gsap.matchMedia()`: desactivan pin/parallax en móvil
  cuando aplica y respetan `prefers-reduced-motion`.
- En archivos `.astro`, los CTA usan `buttonVariants()` sobre `<a>` planos
  (no `Button asChild`, que pierde estilos con slots de Astro).

## Pendientes / Roadmap

- [ ] Reemplazar testimonios placeholder (`src/data/testimonials.ts`) por
      citas reales autorizadas.
- [ ] Incorporar videos de instalación (no se pudieron importar en esta
      iteración; arrastrarlos a `brand-assets/video/`).
- [ ] Página dedicada de pintura térmica (`/pintura-termica`) con el spec de
      `docs/spec-pintura-termica.md` del repo v1.
- [ ] Cotizador / simulador — diseño y plan en [docs/spec-cotizador.md](docs/spec-cotizador.md).
- [ ] **E-commerce in-house**: el catálogo en `src/config/site.ts` ya modela
      id/precio/specs por producto; siguiente paso: carrito + checkout
      (Astro server islands o endpoint API) y pasarela local (Wompi/MercadoPago).
