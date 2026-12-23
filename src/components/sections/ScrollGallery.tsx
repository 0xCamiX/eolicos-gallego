import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { galleryItems } from '@/data/gallery';
import { gsap } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/**
 * Galería horizontal "pinned": en desktop la sección se fija y el scroll
 * vertical desplaza el carrusel con scrub. En móvil (o con movimiento
 * reducido) degrada a scroll horizontal nativo con snap.
 */
export default function ScrollGallery() {
  const scope = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;

      const mm = gsap.matchMedia();
      mm.add(
        '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        () => {
          const distance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth);

          gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: scope.current,
              start: 'top top',
              end: () => `+=${distance()}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          gsap.fromTo(
            '[data-gallery-progress]',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: scope.current,
                start: 'top top',
                end: () => `+=${distance()}`,
                scrub: 1,
              },
            },
          );
        },
      );
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      id="galeria"
      className="relative overflow-clip bg-background"
    >
      <div className="flex flex-col justify-center gap-8 py-16 md:min-h-svh md:pt-28 md:pb-10 md:gap-10 md:overflow-hidden">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-6">
          <p className="font-semibold text-primary text-sm uppercase tracking-widest">
            Galería
          </p>
          <div className="mt-3 flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-12">
            <h2 className="display-type max-w-xl text-4xl text-foreground md:text-5xl">
              10 años instalando en toda Colombia
            </h2>
            <p className="max-w-sm text-pretty text-muted-foreground leading-relaxed">
              Llevamos ventilación natural a hogares en condominios, bodegas y
              empresas a nivel nacional.
            </p>
          </div>
        </div>

        <div className="snap-x snap-mandatory overflow-x-auto md:snap-none md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div
            ref={trackRef}
            className="flex w-max items-center gap-5 px-4 md:gap-8 md:px-[8vw]"
          >
            {galleryItems.map((item, i) => (
              <figure
                key={item.src}
                className={cn(
                  'group relative shrink-0 snap-center overflow-hidden rounded-3xl bg-muted shadow-black/10 shadow-xl',
                  item.orientation === 'portrait'
                    ? 'aspect-[3/4] w-[72vw] max-w-[340px] md:w-[min(28vw,40svh)] md:max-w-[420px]'
                    : 'aspect-[4/3] w-[84vw] max-w-[460px] md:w-[min(42vw,58svh)] md:max-w-[620px]',
                )}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80"
                />
                <figcaption className="absolute bottom-4 left-4 flex items-center gap-2">
                  <span className="rounded-full bg-black/55 px-4 py-1.5 font-medium text-white text-xs backdrop-blur">
                    {item.caption}
                  </span>
                </figcaption>
                <span className="absolute top-4 right-4 rounded-full bg-black/40 px-2.5 py-1 font-semibold text-[11px] text-white/85 tabular-nums backdrop-blur">
                  {String(i + 1).padStart(2, '0')} /{' '}
                  {String(galleryItems.length).padStart(2, '0')}
                </span>
              </figure>
            ))}
          </div>
        </div>

        <div className="mx-auto hidden h-1 w-44 overflow-hidden rounded-full bg-muted md:block">
          <div
            data-gallery-progress
            className="h-full w-full origin-left scale-x-0 bg-primary"
          />
        </div>
      </div>
    </section>
  );
}
