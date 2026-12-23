import NumberField from '@/components/cotizador/NumberField';
import type { FieldErrors } from '@/components/cotizador/validation';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { roofMaterials, spaceUses } from '@/config/site';
import {
  ROOF_TYPES,
  type RoofTypeId,
  type SimulationInput,
} from '@/lib/cotizador';
import { cn } from '@/lib/utils';

/** Perfiles esquemáticos de cubierta para las tarjetas del selector. */
const ROOF_PROFILES: Record<RoofTypeId, string> = {
  '1pend': 'M4 20 L4 14 L44 6 L44 20',
  '2pend': 'M4 20 L4 12 L24 4 L44 12 L44 20',
  '3pend': 'M4 20 L4 12 L14 4 L24 12 L34 4 L44 12 L44 20',
};

interface StepEspacioProps {
  input: SimulationInput;
  errors: FieldErrors;
  onChange: (patch: Partial<SimulationInput>) => void;
}

export default function StepEspacio({
  input,
  errors,
  onChange,
}: StepEspacioProps) {
  // Radix Select no conoce la etiqueta del valor hasta abrir el listado,
  // así que la pasamos explícitamente como children de SelectValue.
  const selectedUse = spaceUses.find(u => u.label === input.usoLabel);
  const selectedMaterial = roofMaterials.find(
    m => m.value === input.materialValue,
  );

  return (
    <div className="grid gap-7">
      {/* Tipo de cubierta */}
      <fieldset>
        <legend className="mb-3 font-medium text-sm">Tipo de cubierta</legend>
        <div className="grid grid-cols-3 gap-3">
          {ROOF_TYPES.map(roof => {
            const active = input.tipoCubierta === roof.id;
            return (
              <button
                key={roof.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ tipoCubierta: roof.id })}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-2xl border bg-white p-4 transition-all',
                  active
                    ? 'border-primary bg-accent/40 ring-2 ring-primary/30'
                    : 'border-border hover:border-primary/40',
                )}
              >
                <svg
                  viewBox="0 0 48 24"
                  aria-hidden="true"
                  className={cn(
                    'h-7 w-14',
                    active ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  <path
                    d={ROOF_PROFILES[roof.id]}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  className={cn(
                    'font-medium text-xs',
                    active ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {roof.label}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Medidas en planta */}
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          id="largo"
          label="Largo"
          unit="m"
          value={input.largo}
          onChange={largo => onChange({ largo })}
          error={errors.largo}
        />
        <NumberField
          id="ancho"
          label="Ancho"
          unit="m"
          value={input.ancho}
          onChange={ancho => onChange({ ancho })}
          error={errors.ancho}
        />
      </div>

      {/* Alturas según cubierta */}
      {input.tipoCubierta === '1pend' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="hMin"
            label="Altura mínima"
            unit="m"
            value={input.hMin}
            onChange={hMin => onChange({ hMin })}
            error={errors.hMin}
          />
          <NumberField
            id="hMax"
            label="Altura máxima"
            unit="m"
            value={input.hMax}
            onChange={hMax => onChange({ hMax })}
            error={errors.hMax}
          />
        </div>
      )}
      {input.tipoCubierta === '2pend' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            id="hPared"
            label="Altura de pared"
            unit="m"
            value={input.hPared}
            onChange={hPared => onChange({ hPared })}
            error={errors.hPared}
          />
          <NumberField
            id="hCumbrera"
            label="Altura de cumbrera"
            unit="m"
            value={input.hCumbrera}
            onChange={hCumbrera => onChange({ hCumbrera })}
            error={errors.hCumbrera}
          />
        </div>
      )}
      {input.tipoCubierta === '3pend' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            id="hPared3"
            label="Altura de pared"
            unit="m"
            value={input.hPared}
            onChange={hPared => onChange({ hPared })}
            error={errors.hPared}
          />
          <NumberField
            id="hMax3"
            label="Altura máxima"
            unit="m"
            value={input.hMax3}
            onChange={hMax3 => onChange({ hMax3 })}
            error={errors.hMax3}
          />
          <NumberField
            id="numNaves"
            label="Número de naves"
            step={1}
            min={1}
            value={input.numNaves}
            onChange={numNaves => onChange({ numNaves })}
            error={errors.numNaves}
          />
        </div>
      )}

      {/* Uso y material */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="uso">Uso del espacio</Label>
          <Select
            value={input.usoLabel}
            onValueChange={usoLabel => onChange({ usoLabel })}
          >
            <SelectTrigger id="uso" className="w-full bg-white">
              <SelectValue placeholder="Selecciona el uso">
                {selectedUse
                  ? `${selectedUse.label} · ${selectedUse.ach} ACH`
                  : null}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {spaceUses.map(use => (
                <SelectItem key={use.label} value={use.label}>
                  {use.label} · {use.ach} ACH
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="material">Material de la teja</Label>
          <Select
            value={input.materialValue}
            onValueChange={materialValue => onChange({ materialValue })}
          >
            <SelectTrigger id="material" className="w-full bg-white">
              <SelectValue placeholder="Selecciona el material">
                {selectedMaterial
                  ? `${selectedMaterial.label} · ×${selectedMaterial.factor}`
                  : null}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {roofMaterials.map(material => (
                <SelectItem key={material.value} value={material.value}>
                  {material.label} · ×{material.factor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
