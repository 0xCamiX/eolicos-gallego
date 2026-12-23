import type { SimulationInput } from '@/lib/cotizador';

export type FieldErrors = Partial<Record<string, string>>;

/** Validación del paso 1 (geometría del espacio). */
export function validateEspacio(input: SimulationInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!(input.largo > 0)) errors.largo = 'Ingresa el largo en metros';
  if (!(input.ancho > 0)) errors.ancho = 'Ingresa el ancho en metros';

  if (input.tipoCubierta === '1pend') {
    if (!(input.hMin > 0)) errors.hMin = 'Indica la altura mínima';
    if (!(input.hMax >= input.hMin))
      errors.hMax = 'Debe ser mayor o igual a la mínima';
  } else if (input.tipoCubierta === '2pend') {
    if (!(input.hPared > 0)) errors.hPared = 'Indica la altura de pared';
    if (!(input.hCumbrera > input.hPared))
      errors.hCumbrera = 'Debe superar la altura de pared';
  } else {
    if (!(input.hPared > 0)) errors.hPared = 'Indica la altura de pared';
    if (!(input.hMax3 > input.hPared))
      errors.hMax3 = 'Debe superar la altura de pared';
    if (!(input.numNaves >= 1)) errors.numNaves = 'Mínimo 1 nave';
  }

  return errors;
}

export function isStepValid(step: number, input: SimulationInput): boolean {
  if (step === 1) return Object.keys(validateEspacio(input)).length === 0;
  return true;
}
