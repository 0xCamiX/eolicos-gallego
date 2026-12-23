import { MessageCircle, PaintRoller, Printer, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import NumberField from '@/components/cotizador/NumberField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { paint } from '@/config/site';
import {
  buildQuoteHTML,
  buildQuoteTotals,
  buildQuoteWhatsAppUrl,
  type ClientData,
  formatCOP,
  generateQuoteNumber,
  PAINT_COVERAGE,
  type QuoteState,
  recommendModel,
  type SimulationInput,
  simulate,
  TAX_RATE,
} from '@/lib/cotizador';
import { cn } from '@/lib/utils';

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

const CLIENT_FIELDS: Array<{
  key: keyof ClientData;
  label: string;
  autoComplete: string;
  type?: string;
}> = [
  { key: 'name', label: 'Nombre', autoComplete: 'name' },
  { key: 'phone', label: 'Teléfono', autoComplete: 'tel', type: 'tel' },
  { key: 'city', label: 'Ciudad', autoComplete: 'address-level2' },
  { key: 'address', label: 'Dirección', autoComplete: 'street-address' },
];

interface StepResultadoProps {
  quote: QuoteState;
  onInputChange: (patch: Partial<SimulationInput>) => void;
  onQuoteChange: (patch: Partial<Omit<QuoteState, 'input'>>) => void;
  onRestart: () => void;
}

/** Imprime un documento HTML autocontenido mediante un iframe oculto. */
function printHTML(html: string) {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  iframe.srcdoc = html;
  iframe.onload = () => {
    const win = iframe.contentWindow;
    if (!win) return;
    win.addEventListener('afterprint', () => iframe.remove());
    win.focus();
    win.print();
  };
  document.body.appendChild(iframe);
}

/**
 * Paso 3: resultado técnico, comparativa de modelos, pintura térmica,
 * datos del cliente y cotización formal (WhatsApp / impresión).
 */
export default function StepResultado({
  quote,
  onInputChange,
  onQuoteChange,
  onRestart,
}: StepResultadoProps) {
  const [quoteNumber] = useState(generateQuoteNumber);
  const { input, client, note, paintEnabled, paintAreaM2 } = quote;

  const simulation = simulate(input);
  const options = recommendModel(input);
  const selected = simulation.extractor;
  const totals = buildQuoteTotals(
    selected
      ? [{ modeloId: selected.id, cantidad: simulation.extractorCount }]
      : [],
    paintEnabled,
    paintAreaM2,
  );
  const hasQuote = totals.subtotal > 0;

  const docArgs = { totals, client, simulation, note, quoteNumber };
  const whatsappUrl = buildQuoteWhatsAppUrl(docArgs);

  const togglePaint = (enabled: boolean) =>
    onQuoteChange({
      paintEnabled: enabled,
      paintAreaM2:
        enabled && !(paintAreaM2 > 0)
          ? Math.round((input.largo || 0) * (input.ancho || 0))
          : paintAreaM2,
    });

  const stats = [
    {
      label: 'Volumen del recinto',
      value: nf.format(simulation.volumen),
      unit: 'm³',
    },
    {
      label: 'Caudal requerido',
      value: nf.format(simulation.qCorregido),
      unit: 'm³/h',
    },
    {
      label: 'Capacidad por equipo',
      value: nf.format(simulation.capReal),
      unit: 'm³/h',
    },
    {
      label: 'Equipos necesarios',
      value: String(simulation.extractorCount),
      unit: 'und',
    },
  ];

  return (
    <div className="grid gap-7">
      {/* Resultado técnico */}
      <div className="rounded-3xl bg-brand-ink p-6 text-white md:p-8">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold text-brand-glow text-xs uppercase tracking-wider">
            Resultado técnico
          </p>
          <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-[11px] text-white/80 tabular-nums">
            Cotización {quoteNumber}
          </span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
          {stats.map(stat => (
            <div key={stat.label}>
              <p className="font-extrabold text-3xl tracking-tight">
                {stat.value}
                <span className="ml-1 text-brand-glow text-sm">
                  {stat.unit}
                </span>
              </p>
              <p className="mt-1 text-white/60 text-xs">{stat.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-white/50 text-xs">
          {simulation.cubiertaLabel} · {simulation.materialLabel} (×
          {simulation.materialFactor}) · {simulation.usoLabel} ({simulation.ach}{' '}
          ACH) · viento {input.viento} m/s
        </p>
      </div>

      {/* Comparativa de modelos (seleccionable) */}
      <fieldset>
        <legend className="font-semibold text-foreground text-sm">
          Elige el modelo
        </legend>
        <div className="mt-3 grid gap-2">
          {options.map(option => {
            const isSelected = selected?.id === option.extractor.id;
            return (
              <button
                key={option.extractor.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onInputChange({ modeloId: option.extractor.id })}
                className={cn(
                  'flex items-center justify-between gap-4 rounded-2xl border bg-white px-4 py-3 text-left transition-all',
                  isSelected
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <span className="flex items-center gap-3">
                  <span className="font-extrabold text-lg text-primary">
                    {option.extractor.size}"
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {option.extractor.planName}
                  </span>
                  {option.recommended && (
                    <Badge className="rounded-full px-2 text-[10px]">
                      Recomendado
                    </Badge>
                  )}
                </span>
                <span className="text-right text-sm tabular-nums">
                  <span className="text-muted-foreground">
                    {option.unidades} und ·{' '}
                  </span>
                  <span className="font-bold text-foreground">
                    {formatCOP(option.total)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Pintura térmica */}
      <div className="rounded-2xl border border-border bg-brand-sand/60 p-4 md:p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-primary shadow-sm">
              <PaintRoller className="size-4" />
            </span>
            <div>
              <Label htmlFor="paint-toggle" className="font-semibold">
                Añadir pintura térmica
              </Label>
              <p className="text-muted-foreground text-xs">
                Reduce hasta 30 °C en cubierta · {formatCOP(paint.price)} /{' '}
                {paint.unitLabel} ({PAINT_COVERAGE} m²)
              </p>
            </div>
          </div>
          <Switch
            id="paint-toggle"
            checked={paintEnabled}
            onCheckedChange={togglePaint}
          />
        </div>
        {paintEnabled && (
          <div className="mt-4 grid items-end gap-4 sm:grid-cols-2">
            <NumberField
              id="paint-area"
              label="Área a pintar"
              unit="m²"
              step={1}
              value={paintAreaM2}
              onChange={area => onQuoteChange({ paintAreaM2: area })}
            />
            <p className="pb-2 text-foreground/80 text-sm">
              <span className="font-bold text-foreground">
                {totals.paintCount} {paint.unitLabel}
                {totals.paintCount === 1 ? '' : 's'}
              </span>{' '}
              · {formatCOP(totals.paintTotal)}
            </p>
          </div>
        )}
      </div>

      {/* Datos del cliente */}
      <fieldset>
        <legend className="font-semibold text-foreground text-sm">
          Tus datos{' '}
          <span className="font-normal text-muted-foreground">(opcional)</span>
        </legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {CLIENT_FIELDS.map(field => (
            <div key={field.key} className="grid gap-1.5">
              <Label htmlFor={`client-${field.key}`}>{field.label}</Label>
              <Input
                id={`client-${field.key}`}
                type={field.type ?? 'text'}
                autoComplete={field.autoComplete}
                value={client[field.key]}
                onChange={e =>
                  onQuoteChange({
                    client: { ...client, [field.key]: e.target.value },
                  })
                }
                className="bg-white"
              />
            </div>
          ))}
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="quote-note">Observaciones</Label>
            <textarea
              id="quote-note"
              rows={2}
              value={note}
              onChange={e => onQuoteChange({ note: e.target.value })}
              placeholder="Ej.: acceso al techo, horario de instalación…"
              className="w-full resize-y rounded-md border border-input bg-white px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>
        </div>
      </fieldset>

      {/* Totales */}
      <div className="rounded-2xl bg-accent/50 p-5">
        <dl className="grid gap-1.5 text-sm">
          {totals.lines.map(line => (
            <div key={line.extractor.id} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {line.cantidad} × {line.extractor.name}
              </dt>
              <dd className="font-medium tabular-nums">
                {formatCOP(line.subtotal)}
              </dd>
            </div>
          ))}
          {totals.paintCount > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {totals.paintCount} × {paint.name}
              </dt>
              <dd className="font-medium tabular-nums">
                {formatCOP(totals.paintTotal)}
              </dd>
            </div>
          )}
          <Separator className="my-1.5 bg-primary/15" />
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{formatCOP(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              IVA {(TAX_RATE * 100).toFixed(0)}%
            </dt>
            <dd className="tabular-nums">{formatCOP(totals.iva)}</dd>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-4">
            <dt className="font-semibold text-foreground">Total</dt>
            <dd className="font-extrabold text-2xl text-foreground tabular-nums">
              {formatCOP(totals.total)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            asChild
            size="lg"
            className={cn(
              'rounded-full font-semibold',
              !hasQuote && 'pointer-events-none opacity-50',
            )}
          >
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!hasQuote}
            >
              <MessageCircle className="size-4" />
              Enviar por WhatsApp
            </a>
          </Button>
          <Button
            variant="outline"
            size="lg"
            disabled={!hasQuote}
            onClick={() => printHTML(buildQuoteHTML({ ...docArgs, input }))}
            className="rounded-full bg-white font-semibold"
          >
            <Printer className="size-4" />
            Imprimir / PDF
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={onRestart}
            className="rounded-full font-semibold"
          >
            <RotateCcw className="size-4" />
            Volver a empezar
          </Button>
        </div>
      </div>

      <p className="text-muted-foreground text-xs">
        Precios oficiales del catálogo. Los costos de envío pueden variar si el
        proyecto es fuera de Cali, Colombia.
      </p>
    </div>
  );
}
