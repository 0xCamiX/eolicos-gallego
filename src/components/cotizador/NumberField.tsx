import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  min?: number;
  step?: number;
  error?: string;
}

/** Input numérico con unidad y error, pensado para teclado móvil decimal. */
export default function NumberField({
  id,
  label,
  value,
  onChange,
  unit,
  min = 0,
  step = 0.5,
  error,
}: NumberFieldProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : ''}
          onChange={e => onChange(e.target.valueAsNumber)}
          aria-invalid={Boolean(error)}
          className={cn(
            'bg-white',
            unit && 'pr-10',
            error && 'border-destructive focus-visible:ring-destructive/30',
          )}
        />
        {unit && (
          <span className="-translate-y-1/2 pointer-events-none absolute top-1/2 right-3 text-muted-foreground text-sm">
            {unit}
          </span>
        )}
      </div>
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
