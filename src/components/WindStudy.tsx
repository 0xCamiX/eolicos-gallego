import { useEffect, useRef, useState } from 'react';
import { extractors } from '@/config/site';
import { computeCapReal } from '@/lib/cotizador';
import { cn } from '@/lib/utils';
import { drawWindScene } from '@/lib/wind-scene';

const WIND = { min: 1, max: 8, step: 0.5, initial: 4 };

const POSITIONS = [
  {
    id: 'alero',
    label: 'Alero',
    offset: -0.82,
    note: 'El aire caliente sube a la cumbrera y queda atrapado lejos del equipo.',
  },
  {
    id: 'media',
    label: 'Media cubierta',
    offset: -0.42,
    note: 'Extrae mejor, pero todavía queda calor acumulado en la parte alta.',
  },
  {
    id: 'cumbrera',
    label: 'Cumbrera',
    offset: 0,
    note: 'Caso ideal para esta bodega: el punto más alto, con viento libre y salida directa del calor.',
  },
] as const;

type Position = (typeof POSITIONS)[number];

const referenceExtractor =
  extractors.find(extractor => extractor.recommended) ?? extractors[0];

const formatNumber = (value: number, digits = 0) =>
  new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

export default function WindStudy() {
  const [wind, setWind] = useState(WIND.initial);
  const [position, setPosition] = useState<Position>(POSITIONS[0]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef({ wind, position: position.offset as number });
  const redrawRef = useRef<() => void>(() => {});

  const extraction =
    Math.round(computeCapReal(referenceExtractor.capBase, wind) / 100) * 100;

  useEffect(() => {
    target.current = { wind, position: position.offset };
    redrawRef.current();
  }, [wind, position]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const image = new Image();
    const current = { ...target.current };
    let travel = 400;
    let frame = 0;
    let previous = 0;

    const draw = () => {
      const size = { width: canvas.clientWidth, height: canvas.clientHeight };
      drawWindScene(ctx, size, current, travel, image);
    };

    const loop = (ms: number) => {
      const seconds = Math.min(0.05, (ms - previous) / 1000);
      previous = ms;
      const ease = 1 - Math.exp(-seconds * 7);
      current.wind += (target.current.wind - current.wind) * ease;
      current.position += (target.current.position - current.position) * ease;
      travel += seconds * (30 + current.wind * 42);
      draw();
      frame = requestAnimationFrame(loop);
    };

    // Con movimiento reducido no hay bucle: se redibuja solo al cambiar algo.
    redrawRef.current = () => {
      if (!reduceMotion) return;
      Object.assign(current, target.current);
      draw();
    };
    image.onload = draw;
    image.src = '/images/products/extractor-cutout.webp';

    const resizeObserver = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduceMotion) {
        previous = performance.now();
        frame = requestAnimationFrame(loop);
      }
    });
    visibilityObserver.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      image.onload = null;
      redrawRef.current = () => {};
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  return (
    <div>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Corte de una bodega con viento de ${formatNumber(wind, 1)} metros por segundo y un extractor en la posición ${position.label.toLowerCase()}. ${position.note}`}
        className="block h-72 w-full [mask-image:linear-gradient(to_bottom,transparent,black_28%)] md:h-[min(43svh,28rem)]"
      />

      <div className="bg-foreground text-white" data-nav-dark>
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-8 md:grid-cols-2 md:px-8 lg:grid-cols-[1fr_1.3fr_auto] lg:gap-12">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="study-wind" className="text-[15px]">
                Viento de la zona
              </label>
              <output
                htmlFor="study-wind"
                className="whitespace-nowrap font-display text-2xl tabular-nums tracking-[-0.04em]"
              >
                {formatNumber(wind, 1)} m/s
              </output>
            </div>
            <input
              id="study-wind"
              type="range"
              min={WIND.min}
              max={WIND.max}
              step={WIND.step}
              value={wind}
              aria-valuetext={`${formatNumber(wind, 1)} metros por segundo`}
              onChange={event => setWind(Number(event.target.value))}
              className="mt-2 h-8 w-full cursor-pointer accent-brand-glow"
            />
          </div>

          <fieldset className="min-w-0">
            <legend className="text-[15px]">Ubicación del extractor</legend>
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1">
              {POSITIONS.map(option => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={option.id === position.id}
                  onClick={() => setPosition(option)}
                  className={cn(
                    'min-h-11 rounded-lg px-1 font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand-glow',
                    option.id === position.id
                      ? 'bg-white text-foreground'
                      : 'text-white/85 hover:bg-white/10',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p
              aria-live="polite"
              className="mt-3 min-h-10 text-pretty text-sm text-white/85"
            >
              {position.note}
            </p>
          </fieldset>

          <div className="md:min-w-52">
            <p className="text-[15px]">
              Extracción de un equipo de {referenceExtractor.size}″
            </p>
            <p className="mt-2 font-display text-4xl tabular-nums tracking-[-0.05em]">
              {formatNumber(extraction)}
              <span className="ml-1.5 text-lg tracking-normal">m³/h</span>
            </p>
            <p className="mt-2 text-sm text-white/75">
              Estimada según el viento
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
