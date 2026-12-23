import { useGSAP } from '@gsap/react';
import { useRef } from 'react';
import { gsap } from '@/lib/gsap';

interface Stat {
  value: number;
  suffix: string;
  label: string;
}

const stats: Stat[] = [
  { value: 18_500, suffix: 'm³/h', label: 'Capacidad máxima de extracción' },
  { value: 50, suffix: 'm²', label: 'Cobertura por unidad instalada' },
  { value: 1, suffix: 'año', label: 'Garantía escrita de fábrica' },
  { value: 0, suffix: 'kWh', label: 'Consumo de energía eléctrica' },
];

const fmt = (n: number) => new Intl.NumberFormat('es-CO').format(n);

/** Contadores animados al entrar en viewport (renderiza el valor final en SSR). */
export default function Stats() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        for (const el of gsap.utils.toArray<HTMLElement>('[data-stat-value]')) {
          const end = Number(el.dataset.statValue ?? 0);
          const counter = { v: 0 };
          gsap.to(counter, {
            v: end,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            onUpdate: () => {
              el.textContent = fmt(Math.round(counter.v));
            },
          });
        }
      });
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4"
    >
      {stats.map(stat => (
        <div key={stat.label} className="text-center lg:text-left">
          <p className="font-extrabold text-4xl text-white tracking-tight md:text-5xl">
            <span data-stat-value={stat.value}>{fmt(stat.value)}</span>
            <span className="ml-1.5 text-brand-glow text-lg md:text-xl">
              {stat.suffix}
            </span>
          </p>
          <p className="mt-2 text-sm text-white/60">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
