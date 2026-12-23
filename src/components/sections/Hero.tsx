import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Images, MoveHorizontal } from 'lucide-react';
import { useRef, useState } from 'react';
import WindGradient from '@/components/WindGradient';
import {
  buildWhatsAppUrl,
  type Extractor,
  extractors,
  formatPriceCOP,
} from '@/config/site';
import { gsap } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const TITLE_WORDS = ['Extractores', 'Eólicos'];

const PRODUCT_SCALE: Record<number, string> = {
  24: 'scale-[0.88]',
  31: 'scale-[0.94]',
  39: 'scale-100',
};

const defaultExtractor =
  extractors.find(extractor => extractor.recommended) ?? extractors[0];

const formatNumber = (value: number) =>
  new Intl.NumberFormat('es-CO').format(value);

const glassButton =
  'inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-foreground/35 px-4 font-medium text-sm text-white transition-colors hover:bg-foreground/55 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2';

export default function Hero() {
  const scope = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<Extractor>(defaultExtractor);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('[data-hero-word]', {
            yPercent: 110,
            stagger: 0.1,
            duration: 1,
          })
          .from(
            '[data-hero-product]',
            { y: 120, autoAlpha: 0, duration: 1.2 },
            0.25,
          )
          .from(
            '[data-hero-side]',
            { y: 24, autoAlpha: 0, stagger: 0.12, duration: 0.7 },
            0.7,
          )
          .from('[data-hero-bar]', { y: 40, autoAlpha: 0, duration: 0.7 }, 0.8);

        gsap.to('[data-hero-float]', {
          y: 8,
          repeat: -1,
          yoyo: true,
          duration: 3.5,
          ease: 'sine.inOut',
        });

        // Cada efecto anima su propio nodo: compartirlo con la entrada
        // dejaría el parallax anclado a una posición intermedia.
        const scrollTrigger = {
          trigger: scope.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        };
        gsap.to('[data-hero-title]', { y: 90, ease: 'none', scrollTrigger });
        gsap.to('[data-hero-parallax]', {
          y: -50,
          ease: 'none',
          scrollTrigger,
        });
      });
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      id="inicio"
      className="hero-wind relative flex flex-col items-center overflow-clip px-5 pt-24 pb-44 text-white lg:h-svh lg:min-h-[640px] lg:p-0"
    >
      <WindGradient />
      {/* El navbar lee esta zona: el pie del degradado ya es claro */}
      <div
        data-nav-dark
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[88%]"
      />

      <h1
        data-hero-title
        aria-label="Extractores Eólicos"
        className="relative flex flex-col items-center font-display font-normal text-[16.4vw] leading-[0.9] tracking-[-0.055em] sm:text-[14vw] lg:absolute lg:inset-x-0 lg:top-[max(5.75rem,12.5svh)] lg:flex-row lg:justify-center lg:gap-[0.22em] lg:text-[min(9.4vw,17svh)] lg:leading-none"
      >
        {TITLE_WORDS.map(word => (
          <span
            key={word}
            aria-hidden="true"
            className="-mx-[0.06em] -mb-[0.2em] block overflow-hidden px-[0.06em] pt-[0.05em] pb-[0.2em]"
          >
            <span data-hero-word className="block">
              {word}
            </span>
          </span>
        ))}
      </h1>

      <div
        data-hero-parallax
        className="relative z-10 mt-6 lg:absolute lg:inset-x-0 lg:bottom-[7svh] lg:mt-0 lg:flex lg:justify-center"
      >
        <div data-hero-product>
          <div data-hero-float>
            <img
              src="/images/products/extractor-cutout.webp"
              alt={`${selected.name} de Eólicos Gallego en acero`}
              width={752}
              height={888}
              fetchPriority="high"
              className={cn(
                'h-[38svh] max-h-[420px] w-auto origin-bottom drop-shadow-[0_28px_32px_rgba(4,30,20,0.4)] transition-transform duration-700 ease-out lg:h-[62svh] lg:max-h-none',
                PRODUCT_SCALE[selected.size],
              )}
            />
          </div>
        </div>
      </div>

      <div
        data-hero-side
        className="relative order-2 mt-9 w-full max-w-md lg:absolute lg:bottom-44 lg:left-8 lg:z-20 lg:mt-0 lg:w-64 xl:left-12 xl:w-80"
      >
        <p className="text-pretty font-medium text-xl leading-snug xl:text-2xl">
          Aire fresco en tu techo, sin gastar un vatio.
        </p>
        <p className="mt-3 text-pretty text-[15px] text-white/90 leading-relaxed lg:min-h-[4.9rem]">
          {selected.description}
        </p>
        <p className="mt-4 flex items-baseline gap-2.5">
          <span className="font-medium text-xl tabular-nums">
            {formatPriceCOP(selected.price)}
          </span>
          <span className="text-sm text-white/85">+ IVA por unidad</span>
        </p>
      </div>

      <div
        data-hero-side
        className="relative order-3 mt-9 w-full max-w-md lg:absolute lg:right-8 lg:bottom-44 lg:z-20 lg:mt-0 lg:w-64 xl:right-12 xl:w-80"
      >
        <p className="flex items-center gap-2.5 font-medium text-xl">
          <MoveHorizontal className="size-6" aria-hidden="true" />
          {selected.size} pulgadas
        </p>
        <dl className="mt-3 divide-y divide-white/20 text-[15px]">
          {[
            ['Extracción', `${formatNumber(selected.capBase)} m³/h`],
            ['Cobertura', `${selected.coverageM2} m² aprox.`],
            ['Consumo eléctrico', '0 W'],
            ['Garantía', '1 año'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-white/90">{label}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex gap-2.5">
          <a href="#especificaciones" className={glassButton}>
            Ficha técnica
          </a>
          <a href="#galeria" className={glassButton}>
            <Images className="size-4" aria-hidden="true" />
            Galería
          </a>
        </div>
      </div>

      <div
        data-hero-bar
        className="relative z-20 order-1 mt-6 w-full max-w-md lg:absolute lg:bottom-6 lg:mt-0 lg:max-w-3xl"
      >
        <div className="flex flex-col gap-2 rounded-xl bg-white p-1.5 text-foreground shadow-[0_12px_40px_rgba(4,30,20,0.3)] lg:flex-row lg:items-center">
          <p className="hidden flex-1 pl-4 font-display font-medium text-xl lg:block">
            {selected.planName}
          </p>
          <fieldset className="flex gap-1 lg:border-border lg:border-l lg:px-3">
            <legend className="sr-only">Diámetro del extractor</legend>
            {extractors.map(extractor => (
              <button
                key={extractor.id}
                type="button"
                aria-pressed={extractor.id === selected.id}
                aria-label={`${extractor.size} pulgadas, ${extractor.planName}`}
                onClick={() => setSelected(extractor)}
                className={cn(
                  'h-11 flex-1 rounded-lg px-4 font-medium text-[15px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-brand lg:flex-none',
                  extractor.id === selected.id
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {extractor.size}″
              </button>
            ))}
          </fieldset>
          <a
            href={buildWhatsAppUrl(selected.name)}
            target="_blank"
            rel="noreferrer"
            className="shine-sweep flex h-13 items-center justify-between gap-6 rounded-lg bg-brand-ink px-5 font-medium text-[15px] text-white transition-colors hover:bg-brand-deeper focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 lg:min-w-72"
          >
            <span className="flex items-center gap-1.5">
              Cotizar
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
            <span className="tabular-nums">
              {formatPriceCOP(selected.price)}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
