import { Sparkles, Wind } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  formatCOP,
  recommendModel,
  type SimulationInput,
} from '@/lib/cotizador';
import { cn } from '@/lib/utils';

interface StepCondicionesProps {
  input: SimulationInput;
  onChange: (patch: Partial<SimulationInput>) => void;
}

export default function StepCondiciones({
  input,
  onChange,
}: StepCondicionesProps) {
  const options = recommendModel(input);

  return (
    <div className="grid gap-8">
      {/* Viento */}
      <div className="grid gap-3">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="viento">Viento promedio de la zona</Label>
          <span className="flex items-center gap-1.5 font-bold text-foreground text-lg tabular-nums">
            <Wind className="size-4 text-primary" />
            {input.viento.toFixed(1)} m/s
          </span>
        </div>
        <Slider
          id="viento"
          min={0.5}
          max={8}
          step={0.5}
          value={[input.viento]}
          onValueChange={([viento]) => onChange({ viento })}
        />
        <p className="text-muted-foreground text-xs">
          En Cali y el Valle el promedio ronda los 4 m/s. A menos viento, cada
          equipo extrae menos y pueden necesitarse más unidades.
        </p>
      </div>

      {/* Modelo */}
      <fieldset>
        <legend className="mb-3 font-medium text-sm">
          Modelo de extractor
        </legend>
        <div className="grid gap-3">
          <button
            type="button"
            aria-pressed={input.modeloId === null}
            onClick={() => onChange({ modeloId: null })}
            className={cn(
              'flex items-center gap-3 rounded-2xl border bg-white p-4 text-left transition-all',
              input.modeloId === null
                ? 'border-primary bg-accent/40 ring-2 ring-primary/30'
                : 'border-border hover:border-primary/40',
            )}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="size-4" />
            </span>
            <span>
              <span className="block font-semibold text-sm">
                Recomiéndame el ideal
              </span>
              <span className="block text-muted-foreground text-xs">
                Comparamos los tres modelos y elegimos el de menor costo total
              </span>
            </span>
          </button>

          <div className="grid gap-3 sm:grid-cols-3">
            {options.map(option => {
              const active = input.modeloId === option.extractor.id;
              return (
                <button
                  key={option.extractor.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ modeloId: option.extractor.id })}
                  className={cn(
                    'relative rounded-2xl border bg-white p-4 text-left transition-all',
                    active
                      ? 'border-primary bg-accent/40 ring-2 ring-primary/30'
                      : 'border-border hover:border-primary/40',
                  )}
                >
                  {option.recommended && (
                    <Badge className="-top-2.5 absolute right-3 rounded-full px-2 text-[10px]">
                      Mejor precio
                    </Badge>
                  )}
                  <span className="block font-extrabold text-2xl text-primary">
                    {option.extractor.size}"
                  </span>
                  <span className="block font-medium text-foreground text-sm">
                    {option.extractor.planName}
                  </span>
                  <span className="mt-1 block text-muted-foreground text-xs">
                    {option.unidades > 0
                      ? `${option.unidades} und · ${formatCOP(option.total)}`
                      : 'Completa tus medidas'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </fieldset>
    </div>
  );
}
