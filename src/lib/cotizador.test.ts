import { describe, expect, test } from 'bun:test';
import {
  buildQuoteTotals,
  buildWhatsAppMessage,
  computeCapReal,
  computeRequiredFlow,
  computeVolume,
  DEFAULT_INPUT,
  DEFAULT_STATE,
  generateQuoteNumber,
  paintUnitsFromArea,
  parseQuote,
  recommendModel,
  type SimulationInput,
  serializeQuote,
  simulate,
} from './cotizador';

/** Base: nave 20×12 m, bodega (8 ACH), metálica simple (×1.25), viento 4. */
const base: SimulationInput = { ...DEFAULT_INPUT };

describe('computeVolume', () => {
  test('1 pendiente: promedio de alturas', () => {
    const v = computeVolume({
      ...base,
      tipoCubierta: '1pend',
      hMin: 3,
      hMax: 6,
    });
    expect(v).toBe(20 * 12 * 4.5); // 1080
  });

  test('2 pendientes: pared + triángulo de cumbrera', () => {
    const v = computeVolume({
      ...base,
      tipoCubierta: '2pend',
      hPared: 3.5,
      hCumbrera: 6.5,
    });
    expect(v).toBe(20 * 12 * 3.5 + (20 * 12 * 3) / 2); // 1200
  });

  test('3+ naves: promedio pared / máxima', () => {
    const v = computeVolume({
      ...base,
      tipoCubierta: '3pend',
      hPared: 3.5,
      hMax3: 7,
    });
    expect(v).toBe(20 * 12 * 5.25); // 1260
  });

  test('entradas no numéricas cuentan como 0', () => {
    const v = computeVolume({
      ...base,
      largo: Number.NaN,
      tipoCubierta: '2pend',
    });
    expect(v).toBe(0);
  });
});

describe('computeCapReal', () => {
  test('a 4 m/s rinde la capacidad base', () => {
    expect(computeCapReal(12_500, 4)).toBe(12_500);
  });

  test('a 1 m/s rinde la mitad (√(1/4))', () => {
    expect(computeCapReal(12_500, 1)).toBe(6_250);
  });

  test('el viento se acota a mínimo 0.5 m/s', () => {
    expect(computeCapReal(12_500, 0)).toBeCloseTo(
      12_500 * Math.sqrt(0.5 / 4),
      5,
    );
  });
});

describe('computeRequiredFlow', () => {
  test('volumen × ACH × factor de material', () => {
    // 1200 m³ × 8 ACH × 1.25 = 12.000 m³/h
    expect(computeRequiredFlow(base)).toBe(12_000);
  });
});

describe('recommendModel', () => {
  test('ordena por costo total y recomienda el más económico', () => {
    const options = recommendModel(base); // Q = 12.000, viento 4
    // 24": ⌈12000/8500⌉=2 → $1.660.000 | 31": 1 → $930.000 | 39": 1 → $1.450.000
    expect(options.map(o => o.extractor.id)).toEqual([31, 39, 24]);
    expect(options[0].recommended).toBe(true);
    expect(options[0].unidades).toBe(1);
    expect(options[0].total).toBe(930_000);
    expect(options[1].recommended).toBe(false);
  });

  test('sin demanda (área 0) no recomienda', () => {
    const options = recommendModel({ ...base, largo: 0 });
    expect(options.every(o => !o.recommended)).toBe(true);
    expect(options.every(o => o.unidades === 0)).toBe(true);
  });
});

describe('simulate', () => {
  test('con modelo automático usa la recomendación', () => {
    const result = simulate({ ...base, modeloId: null });
    expect(result.extractor?.id).toBe(31);
    expect(result.extractorCount).toBe(1);
    expect(result.qCorregido).toBe(12_000);
    expect(result.cubiertaLabel).toBe('2 Pendientes');
  });

  test('con modelo manual respeta la elección', () => {
    const result = simulate({ ...base, modeloId: 24 });
    expect(result.extractor?.id).toBe(24);
    expect(result.extractorCount).toBe(2); // ⌈12000/8500⌉
  });

  test('etiqueta de naves usa el número configurado', () => {
    const result = simulate({ ...base, tipoCubierta: '3pend', numNaves: 4 });
    expect(result.cubiertaLabel).toBe('4 Naves');
  });
});

describe('paintUnitsFromArea', () => {
  test.each([
    [0, 0],
    [50, 1],
    [51, 2],
    [120, 3],
    [-5, 0],
  ])('%p m² → %p cuñetes', (area, expected) => {
    expect(paintUnitsFromArea(area)).toBe(expected);
  });
});

describe('buildQuoteTotals', () => {
  test('líneas + pintura + IVA 19%', () => {
    const totals = buildQuoteTotals([{ modeloId: 31, cantidad: 2 }], true, 120);
    expect(totals.lines).toHaveLength(1);
    expect(totals.lines[0].subtotal).toBe(1_860_000);
    expect(totals.paintCount).toBe(3);
    expect(totals.paintTotal).toBe(1_350_000);
    expect(totals.subtotal).toBe(3_210_000);
    expect(totals.iva).toBeCloseTo(609_900, 5);
    expect(totals.total).toBeCloseTo(3_819_900, 5);
  });

  test('ignora modelos inexistentes y cantidades negativas', () => {
    const totals = buildQuoteTotals(
      [
        { modeloId: 999, cantidad: 3 },
        { modeloId: 24, cantidad: -2 },
      ],
      false,
      0,
    );
    expect(totals.lines).toHaveLength(1);
    expect(totals.subtotal).toBe(0);
    expect(totals.total).toBe(0);
  });
});

describe('persistencia', () => {
  test('serializeQuote / parseQuote es un roundtrip', () => {
    const state = {
      ...DEFAULT_STATE,
      input: { ...base, largo: 35, modeloId: 39 },
      paintEnabled: true,
      paintAreaM2: 80,
      note: 'Proyecto Yumbo',
    };
    const parsed = parseQuote(serializeQuote(state));
    expect(parsed).toEqual(state);
  });

  test('entradas corruptas devuelven null', () => {
    expect(parseQuote('garbage%')).toBeNull();
    expect(parseQuote(encodeURIComponent('{"x":1}'))).toBeNull();
    const badRoof = serializeQuote({
      ...DEFAULT_STATE,
      // @ts-expect-error cubierta inválida a propósito
      input: { ...base, tipoCubierta: 'domo' },
    });
    expect(parseQuote(badRoof)).toBeNull();
  });
});

describe('salidas', () => {
  test('el número de cotización tiene formato EG-XXXXXX', () => {
    expect(generateQuoteNumber()).toMatch(/^EG-\d{6}$/);
  });

  test('el mensaje de WhatsApp incluye folio, totales y datos técnicos', () => {
    const simulation = simulate(base);
    const totals = buildQuoteTotals([{ modeloId: 31, cantidad: 1 }], false, 0);
    const msg = buildWhatsAppMessage({
      totals,
      client: { name: 'Ana', phone: '300', city: 'Cali', address: '-' },
      simulation,
      note: '',
      quoteNumber: 'EG-123456',
    });
    expect(msg).toContain('EG-123456');
    expect(msg).toContain('Cliente: Ana');
    expect(msg).toContain('Q: 12000 m3/h');
    expect(msg).toContain('TOTAL:');
    expect(msg).toContain('IVA 19%:');
  });
});
