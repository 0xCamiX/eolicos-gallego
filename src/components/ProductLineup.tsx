import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl, extractors, formatPriceCOP } from '@/config/site';
import { cn } from '@/lib/utils';

const AREA = { min: 20, max: 500, step: 10, initial: 120 };

const largestSize = Math.max(...extractors.map(extractor => extractor.size));

const formatNumber = (value: number) =>
  new Intl.NumberFormat('es-CO').format(value);

export default function ProductLineup() {
  const [area, setArea] = useState(AREA.initial);

  const options = extractors.map(extractor => {
    const units = Math.ceil(area / extractor.coverageM2);
    return { extractor, units, total: units * extractor.price };
  });
  const lowestTotal = Math.min(...options.map(option => option.total));

  return (
    <div
      data-nav-dark
      className="lineup-stage rounded-[2rem] p-4 text-white md:rounded-[2.5rem] md:p-8"
    >
      <div className="grid gap-5 p-2 md:grid-cols-[auto_1fr] md:items-end md:gap-14">
        <div>
          <label htmlFor="lineup-area" className="text-white/85">
            ¿Cuántos m² quieres ventilar?
          </label>
          <output
            htmlFor="lineup-area"
            className="mt-1 block font-display text-6xl tabular-nums tracking-[-0.05em] md:min-w-72 md:text-7xl"
          >
            {area} m²
          </output>
        </div>
        <div className="md:pb-3">
          <input
            id="lineup-area"
            type="range"
            min={AREA.min}
            max={AREA.max}
            step={AREA.step}
            value={area}
            aria-valuetext={`${area} metros cuadrados`}
            onChange={event => setArea(Number(event.target.value))}
            className="h-8 w-full cursor-pointer accent-brand-glow"
          />
          <div className="flex justify-between text-sm text-white/75 tabular-nums">
            <span>{AREA.min} m²</span>
            <span>{AREA.max} m²</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-x-4 gap-y-10 md:mt-4 md:grid-cols-3">
        {options.map(({ extractor, units, total }) => {
          const isLowest = total === lowestTotal;
          return (
            <article key={extractor.id} className="flex flex-col">
              <div className="flex h-60 items-end justify-center md:h-72 lg:h-[23rem]">
                <img
                  src="/images/products/extractor-cutout.webp"
                  alt={`${extractor.name}, a escala frente a los otros diámetros`}
                  width={752}
                  height={888}
                  loading="lazy"
                  style={{ height: `${(extractor.size / largestSize) * 100}%` }}
                  className="-mb-4 w-auto drop-shadow-[0_20px_24px_rgb(0_0_0/0.35)]"
                />
              </div>

              <div
                className={cn(
                  'spotlight-card relative z-10 flex flex-1 flex-col rounded-3xl p-5 transition-colors duration-500 lg:p-6',
                  isLowest
                    ? 'bg-white text-foreground'
                    : 'bg-[#1d3a2f]/85 backdrop-blur-xl',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-5xl tracking-[-0.05em]">
                    {extractor.size}″
                  </h3>
                  <span
                    className={cn(
                      'rounded-full bg-brand-deep px-3 py-1 font-medium text-white text-xs transition-opacity duration-300',
                      !isLowest && 'invisible opacity-0',
                    )}
                  >
                    Menor inversión
                  </span>
                </div>
                <p className="mt-3 font-medium text-lg">{extractor.planName}</p>
                <p
                  className={cn(
                    'mt-1 text-pretty text-[15px] leading-relaxed',
                    isLowest ? 'text-muted-foreground' : 'text-white/85',
                  )}
                >
                  {extractor.description}
                </p>

                <dl
                  className={cn(
                    'mt-auto divide-y pt-5 text-[15px] [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:py-2',
                    isLowest ? 'divide-border' : 'divide-white/20',
                  )}
                >
                  <div>
                    <dt>Precio por equipo</dt>
                    <dd className="font-medium tabular-nums">
                      {formatPriceCOP(extractor.price)}
                    </dd>
                  </div>
                  <div>
                    <dt>Extracción</dt>
                    <dd className="font-medium tabular-nums">
                      {formatNumber(extractor.capBase)} m³/h
                    </dd>
                  </div>
                  <div>
                    <dt>Para {area} m²</dt>
                    <dd className="font-medium tabular-nums">
                      {units} {units === 1 ? 'equipo' : 'equipos'}
                    </dd>
                  </div>
                </dl>

                <a
                  href={buildWhatsAppUrl(
                    `${units} × ${extractor.name} para ${area} m²`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    'relative mt-4 flex h-13 items-center justify-between gap-3 rounded-xl px-4 font-medium text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-2',
                    isLowest
                      ? 'bg-foreground text-white hover:bg-brand-deeper'
                      : 'bg-white/15 text-white hover:bg-white/25',
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    Cotizar
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                  <span className="tabular-nums">{formatPriceCOP(total)}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-6 px-2 text-pretty text-sm text-white/90">
        Precios sin IVA. Cantidades estimadas por área; para un cálculo con
        altura, uso y viento,{' '}
        <a
          href="/cotizador"
          className="font-medium text-white underline underline-offset-4"
        >
          usa el cotizador
        </a>
        .
      </p>
    </div>
  );
}
