import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { buildWhatsAppUrl } from '@/config/site';
import { clientCases } from '@/data/client-cases';
import { cn } from '@/lib/utils';

export default function ClientCases() {
  const [activeId, setActiveId] = useState(clientCases[0].id);
  const active =
    clientCases.find(clientCase => clientCase.id === activeId) ??
    clientCases[0];

  const facts = [
    { label: 'Cubierta', value: active.roof },
    { label: 'Instalación', value: active.setup },
    ...(active.city ? [{ label: 'Ciudad', value: active.city }] : []),
  ];

  return (
    <div className="relative flex flex-col overflow-clip rounded-[2rem] bg-foreground md:min-h-[min(80svh,42rem)] md:justify-end md:rounded-[2.5rem]">
      <div className="relative h-80 md:absolute md:inset-0 md:h-auto">
        {clientCases.map(({ id, image }) => (
          <img
            key={id}
            src={image.src}
            alt={image.alt}
            aria-hidden={id !== active.id}
            loading="lazy"
            style={{ objectPosition: image.focus }}
            className={cn(
              'absolute inset-0 size-full object-cover transition-[opacity,scale] duration-700 ease-out',
              id === active.id ? 'opacity-100' : 'scale-[1.03] opacity-0',
            )}
          />
        ))}
      </div>

      <fieldset
        aria-label="Tipo de cliente"
        className="absolute top-4 left-4 flex gap-1 rounded-2xl bg-foreground/85 p-1 backdrop-blur-xl md:top-6 md:left-6"
      >
        {clientCases.map(({ id, segment }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === active.id}
            onClick={() => setActiveId(id)}
            className={cn(
              'min-h-11 rounded-xl px-4 font-medium text-sm transition-colors focus-visible:outline-2 focus-visible:outline-brand-glow md:px-5',
              id === active.id
                ? 'bg-white text-foreground'
                : 'text-white hover:bg-white/15',
            )}
          >
            {segment}
          </button>
        ))}
      </fieldset>

      <div
        aria-live="polite"
        className="relative m-2 rounded-3xl bg-white p-5 text-foreground md:m-6 md:w-[27rem] md:p-7"
      >
        <h3 className="text-balance font-display text-2xl leading-tight tracking-[-0.04em] md:text-3xl">
          {active.title}
        </h3>
        {active.testimonial ? (
          <figure className="mt-3">
            <blockquote className="text-pretty leading-relaxed">
              “{active.testimonial.quote}”
            </blockquote>
            <figcaption className="mt-2 font-medium text-sm">
              {active.testimonial.author}
            </figcaption>
          </figure>
        ) : (
          <p className="mt-3 text-pretty text-muted-foreground leading-relaxed">
            {active.description}
          </p>
        )}
        <dl className="mt-5 divide-y divide-border text-[15px]">
          {facts.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <a
          href={buildWhatsAppUrl(active.whatsappTopic)}
          target="_blank"
          rel="noreferrer"
          className="mt-4 flex h-13 items-center justify-between rounded-xl bg-foreground px-5 font-medium text-[15px] text-white transition-colors hover:bg-brand-deeper focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2"
        >
          {active.cta}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
