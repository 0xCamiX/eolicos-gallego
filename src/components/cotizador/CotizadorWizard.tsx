import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useReducer, useRef } from 'react';
import ResumenCard from '@/components/cotizador/ResumenCard';
import StepCondiciones from '@/components/cotizador/StepCondiciones';
import StepEspacio from '@/components/cotizador/StepEspacio';
import StepResultado from '@/components/cotizador/StepResultado';
import {
  isStepValid,
  validateEspacio,
} from '@/components/cotizador/validation';
import { Button } from '@/components/ui/button';
import {
  DEFAULT_STATE,
  parseQuote,
  type QuoteState,
  type SimulationInput,
  serializeQuote,
} from '@/lib/cotizador';
import { gsap } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'eg-cotizador-v2';

const STEPS = [
  { n: 1, label: 'Tu espacio' },
  { n: 2, label: 'Condiciones' },
  { n: 3, label: 'Resultado' },
] as const;

interface WizardState {
  step: 1 | 2 | 3;
  quote: QuoteState;
}

type WizardAction =
  | { type: 'SET_INPUT'; patch: Partial<SimulationInput> }
  | { type: 'SET_QUOTE'; patch: Partial<Omit<QuoteState, 'input'>> }
  | { type: 'GO_TO'; step: WizardState['step'] }
  | { type: 'HYDRATE'; state: WizardState }
  | { type: 'RESET' };

function reducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_INPUT':
      return {
        ...state,
        quote: {
          ...state.quote,
          input: { ...state.quote.input, ...action.patch },
        },
      };
    case 'SET_QUOTE':
      return { ...state, quote: { ...state.quote, ...action.patch } };
    case 'GO_TO':
      return { ...state, step: action.step };
    case 'HYDRATE':
      return action.state;
    case 'RESET':
      return { step: 1, quote: DEFAULT_STATE };
    default:
      return state;
  }
}

export default function CotizadorWizard() {
  const [state, dispatch] = useReducer(reducer, {
    step: 1,
    quote: DEFAULT_STATE,
  });
  const mainRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Recuperar sesión previa
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const { step, quote } = JSON.parse(raw) as {
        step?: number;
        quote?: string;
      };
      const parsed = quote ? parseQuote(quote) : null;
      if (parsed) {
        dispatch({
          type: 'HYDRATE',
          state: {
            step: step === 2 || step === 3 ? step : 1,
            quote: parsed,
          },
        });
      }
    } catch {
      // sessionStorage no disponible: el wizard funciona igual
    }
  }, []);

  // Persistir cada cambio
  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          step: state.step,
          quote: serializeQuote(state.quote),
        }),
      );
    } catch {
      // ignorado a propósito
    }
  }, [state]);

  // Transición entre pasos (se omite en el primer render para no
  // animar ni mover el scroll al cargar la página)
  const firstRender = useRef(true);
  useGSAP(
    () => {
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }
      gsap.fromTo(
        mainRef.current,
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' },
      );
      mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      headingRef.current?.focus({ preventScroll: true });
    },
    { dependencies: [state.step] },
  );

  const input = state.quote.input;
  const errors = validateEspacio(input);
  const canAdvance = isStepValid(state.step, input);

  const goTo = (step: WizardState['step']) => dispatch({ type: 'GO_TO', step });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
      <div>
        {/* Progreso */}
        <ol
          className="flex items-center gap-2"
          aria-label="Pasos del cotizador"
        >
          {STEPS.map((step, i) => {
            const done = state.step > step.n;
            const current = state.step === step.n;
            return (
              <li key={step.n} className="flex items-center gap-2">
                {i > 0 && <span className="h-px w-6 bg-border md:w-10" />}
                <button
                  type="button"
                  aria-current={current ? 'step' : undefined}
                  disabled={step.n > state.step}
                  onClick={() => step.n < state.step && goTo(step.n)}
                  className={cn(
                    'flex items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 text-sm transition-colors',
                    current && 'bg-accent font-semibold text-accent-foreground',
                    done &&
                      'text-muted-foreground hover:bg-muted hover:text-foreground',
                    !current && !done && 'text-muted-foreground/60',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-6 place-items-center rounded-full font-semibold text-xs',
                      current && 'bg-primary text-white',
                      done && 'bg-primary/15 text-primary',
                      !current && !done && 'bg-muted text-muted-foreground',
                    )}
                  >
                    {done ? <Check className="size-3.5" /> : step.n}
                  </span>
                  <span className="hidden sm:inline">{step.label}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Paso actual */}
        <div
          ref={mainRef}
          className="mt-6 scroll-mt-24 rounded-3xl border border-border bg-muted/30 p-5 md:p-7"
        >
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mb-6 font-display font-medium text-foreground text-xl tracking-tight outline-none"
          >
            {STEPS[state.step - 1].label}
          </h2>

          {state.step === 1 && (
            <StepEspacio
              input={input}
              errors={errors}
              onChange={patch => dispatch({ type: 'SET_INPUT', patch })}
            />
          )}
          {state.step === 2 && (
            <StepCondiciones
              input={input}
              onChange={patch => dispatch({ type: 'SET_INPUT', patch })}
            />
          )}
          {state.step === 3 && (
            <StepResultado
              quote={state.quote}
              onInputChange={patch => dispatch({ type: 'SET_INPUT', patch })}
              onQuoteChange={patch => dispatch({ type: 'SET_QUOTE', patch })}
              onRestart={() => dispatch({ type: 'RESET' })}
            />
          )}

          {/* Navegación */}
          {state.step < 3 && (
            <div className="mt-8 flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                onClick={() => goTo((state.step - 1) as WizardState['step'])}
                className={cn(
                  'rounded-full font-semibold',
                  state.step === 1 && 'invisible',
                )}
              >
                <ArrowLeft className="size-4" />
                Atrás
              </Button>
              <Button
                size="lg"
                disabled={!canAdvance}
                onClick={() => goTo((state.step + 1) as WizardState['step'])}
                className="rounded-full px-7 font-semibold"
              >
                {state.step === 2 ? 'Ver resultado' : 'Siguiente'}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Resumen vivo */}
      <aside className="lg:sticky lg:top-24">
        <ResumenCard input={input} />
      </aside>
    </div>
  );
}
