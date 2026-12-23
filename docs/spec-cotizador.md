# Feature Spec — Cotizador de Extractores Eólicos (v2)

**Versión:** 1.0.0
**Fecha:** Noviembre 2026
**Ruta:** `/cotizador`
**Prioridad:** Alta — principal herramienta de generación de leads
**Base:** lógica de cálculo portada del repo v1 (`src/lib/cotizador.ts`)

---

## 1. Objetivo

Permitir que un cliente dimensione su proyecto y obtenga una cotización
formal **en menos de 2 minutos**, terminando en un contacto por WhatsApp
con todo el contexto técnico ya resuelto.

Métricas de éxito:

1. % de visitantes del cotizador que completan los 3 pasos
2. Clics en "Enviar por WhatsApp" (lead calificado)
3. Tiempo medio hasta el resultado

## 2. Aprendizajes de la v1

**Conservar** (ya probado en producción):

- Lógica de cálculo pura y separada de la UI (`cotizador.ts`)
- Las fórmulas técnicas (ver §4) y los datos de `site.ts` como única
  fuente de verdad de precios, materiales (factores) y usos (ACH)
- Cotización formal imprimible (HTML → print) y mensaje de WhatsApp
  con número de cotización `EG-XXXXXX`

**Mejorar**:

| Problema v1 | Decisión v2 |
|---|---|
| Monolito `CotizadorApp.tsx` de 889 líneas | Componentes por paso + `useReducer` |
| ~15 campos visibles a la vez (fricción alta) | Wizard de 3 pasos con campos progresivos |
| Dos pestañas (Simulador / Cotización) desconectadas | Un solo flujo: el resultado del simulador alimenta la cotización |
| El usuario debe elegir el modelo manualmente | Recomendación automática comparando los 3 modelos |
| Sin validación ni estados de error | Validación por paso, botón siguiente deshabilitado |
| Estado se pierde al navegar | Persistencia en `sessionStorage` |

## 3. UX — Wizard de 3 pasos

Página con header propio (hereda navbar global) + barra de progreso.
En desktop, tarjeta de **resumen vivo** sticky a la derecha que se
actualiza con cada campo; en móvil, resumen colapsado arriba del CTA.

### Paso 1 — Tu espacio

- **Tipo de cubierta**: 3 tarjetas visuales (1 pendiente / 2 pendientes /
  3+ naves) con icono esquemático del perfil del techo
- **Medidas**: largo × ancho (m) — inputs numéricos con teclado numérico
  (`inputmode="decimal"`)
- **Alturas** (campos dinámicos según tipo de cubierta):
  - 1 pendiente: h. mínima + h. máxima
  - 2 pendientes: h. pared + h. cumbrera
  - 3+ naves: h. pared + h. máxima + nº de naves
- **Uso del espacio**: select (Bodega, Taller, Cocina industrial, Avícola,
  Porcícola, Oficina, Gimnasio, Invernadero, Galpón) → define ACH
- **Material de la teja**: select (fibrocemento, metálica, UPVC, sandwich…)
  → define factor térmico

### Paso 2 — Condiciones

- **Viento promedio**: slider 0.5–8 m/s (default 4, nota "promedio Cali")
- **Modelo**: "Recomiéndame el ideal" (default) o selección manual
  24" / 31" / 39"

### Paso 3 — Resultado y cotización

- **Resultado técnico** (tarjeta oscura brand-ink, contadores GSAP):
  volumen (m³), caudal requerido Q (m³/h), capacidad real por equipo,
  **n equipos recomendados** destacado
- **Comparativa de modelos**: tabla con los 3 modelos (unidades
  necesarias, costo total) marcando la recomendación
- **Pintura térmica** (cross-sell): toggle + área a pintar → cuñetes
- **Datos del cliente** (opcionales): nombre, teléfono, ciudad, dirección
- **Totales**: subtotal, IVA 19%, total COP
- **Acciones**: `Enviar por WhatsApp` (primario) · `Imprimir / PDF` ·
  `Volver a empezar`

## 4. Modelo de cálculo (portado de v1)

```
Volumen (m³):
  1 pendiente : L × A × (hMin + hMax) / 2
  2 pendientes: L × A × hPared + L × A × (hCumbrera − hPared) / 2
  3+ naves    : L × A × (hPared + hMax) / 2

Q requerido (m³/h)   = Volumen × ACH(uso) × factor(material)
Cap. real por equipo = capBase(modelo) × √(viento / 4)
Equipos necesarios   = ⌈ Q / CapReal ⌉
Recomendación        = modelo con menor costo total
                       (desempate: menos unidades)
Pintura              = ⌈ área / 50 m² ⌉ cuñetes × $450.000
Totales              = subtotal → IVA 19% → total
```

Constantes desde `src/config/site.ts`: `extractors[].capBase/price`,
`roofMaterials[].factor`, `spaceUses[].ach`, `paint`, `taxRate`.

## 5. Arquitectura

```
src/
  pages/cotizador.astro          # Página Astro: SEO + isla client:load
  lib/cotizador.ts               # Funciones puras (portadas + nuevas)
  lib/cotizador.test.ts          # bun test — casos de las 3 cubiertas,
                                 #   recomendación, redondeos, IVA
  config/site.ts                 # + roofMaterials, spaceUses (portar v1)
  components/cotizador/
    CotizadorWizard.tsx          # Isla raíz: useReducer + sessionStorage
    StepEspacio.tsx              # Paso 1
    StepCondiciones.tsx          # Paso 2
    StepResultado.tsx            # Paso 3 (totales + acciones)
    ResumenCard.tsx              # Resumen vivo sticky
    NumberField.tsx              # Input numérico con label y unidad
```

- **shadcn** a añadir: `input`, `label`, `select`, `slider`,
  `radio-group`, `switch` (ya están button, card, badge, separator)
- **Nuevas funciones** en `cotizador.ts`:
  - `recommendModel(input): { modeloId, unidades, total }[]` — evalúa
    los 3 modelos y ordena por costo
  - `serializeQuote(state): string` / `parseQuote` — persistencia y
    futuro deep-link (`/cotizador?q=…`)
- **GSAP**: transición slide/fade entre pasos, CountUp en resultado,
  respeta `prefers-reduced-motion`
- **Navbar**: añadir entrada "Cotizador" → `/cotizador`; los anchors
  existentes pasan a `/#ancla` para funcionar desde cualquier ruta
- **Accesibilidad**: labels reales, `aria-current` en el progreso,
  foco al cambiar de paso, errores anunciados

## 6. SEO

- Title: "Cotizador de Extractores Eólicos | Eólicos Gallego"
- Description y keywords portadas de v1
- La página renderiza server-side el shell (título, copy, beneficios);
  solo el wizard es isla

## 7. Escalabilidad hacia e-commerce

- `QuoteTotals` ya modela un carrito (líneas + cantidades + totales):
  en la fase e-commerce se convierte en el input del checkout
- `serializeQuote` habilita compartir/retomar cotizaciones por URL
- Siguiente fase: Astro Actions para guardar leads (nombre, teléfono,
  cotización) y pasarela local (Wompi / MercadoPago)

## 8. Plan de implementación

| Fase | Alcance | Criterio de aceptación |
|---|---|---|
| **F1** | Portar datos a `site.ts`, `cotizador.ts` + tests | `bun test` verde: 3 cubiertas, recomendación, IVA, pintura |
| **F2** | Página `/cotizador` + wizard (pasos 1–2) + resumen vivo | Validación por paso; estado persiste al recargar |
| **F3** | Paso 3: resultado, comparativa, WhatsApp, print | Mensaje WhatsApp completo; impresión limpia A4 |
| **F4** | QA: móvil 375px, teclado numérico, reduced-motion, build | `astro check` + `bun run build` verdes; Lighthouse ≥ 90 |

Estimación total: ~2.5 días de desarrollo.

## 9. Fuera de alcance (esta iteración)

- Guardar leads en backend / CRM
- Generación de PDF server-side (se usa print del navegador, como v1)
- Multimoneda o precios por zona
