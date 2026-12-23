import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  buildQuoteTotals,
  formatCOP,
  type SimulationInput,
  simulate,
} from '@/lib/cotizador';

const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

interface ResumenCardProps {
  input: SimulationInput;
}

/** Resumen vivo: se recalcula con cada cambio del formulario. */
export default function ResumenCard({ input }: ResumenCardProps) {
  const simulation = simulate(input);
  const area = (input.largo || 0) * (input.ancho || 0);
  const totals = simulation.extractor
    ? buildQuoteTotals(
        [
          {
            modeloId: simulation.extractor.id,
            cantidad: simulation.extractorCount,
          },
        ],
        false,
        0,
      )
    : null;

  const rows: Array<{ label: string; value: string }> = [
    { label: 'Área en planta', value: `${nf.format(area)} m²` },
    { label: 'Volumen', value: `${nf.format(simulation.volumen)} m³` },
    {
      label: 'Caudal requerido',
      value: `${nf.format(simulation.qCorregido)} m³/h`,
    },
    {
      label: 'Capacidad por equipo',
      value: `${nf.format(simulation.capReal)} m³/h`,
    },
  ];

  return (
    <Card className="rounded-3xl border-border bg-white shadow-sm">
      <CardHeader className="gap-1">
        <p className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">
          Resumen en vivo
        </p>
        <div className="flex items-center gap-2">
          <span className="font-bold text-foreground text-lg">
            {simulation.extractor
              ? `${simulation.extractor.size}" ${simulation.extractor.planName}`
              : 'Sin modelo'}
          </span>
          {input.modeloId === null && (
            <Badge
              variant="outline"
              className="rounded-full border-primary/40 text-[10px] text-primary"
            >
              Auto
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="grid gap-2.5">
        {rows.map(row => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-4"
          >
            <span className="text-muted-foreground text-sm">{row.label}</span>
            <span className="font-medium text-foreground text-sm tabular-nums">
              {row.value}
            </span>
          </div>
        ))}
        <Separator className="my-2" />
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-muted-foreground text-sm">
            Equipos necesarios
          </span>
          <span className="font-extrabold text-2xl text-primary tabular-nums">
            {simulation.extractorCount}
          </span>
        </div>
        {totals && (
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-muted-foreground text-sm">
              Estimado equipos
            </span>
            <span className="text-right">
              <span className="block font-bold text-foreground tabular-nums">
                {formatCOP(totals.subtotal)}
              </span>
              <span className="block text-[11px] text-muted-foreground">
                + IVA 19% → {formatCOP(totals.total)}
              </span>
            </span>
          </div>
        )}
        <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
          Cálculo orientativo según tus datos. La cotización formal se genera en
          el último paso.
        </p>
      </CardContent>
    </Card>
  );
}
