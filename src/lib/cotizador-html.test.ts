import { describe, expect, test } from 'bun:test';
import {
  buildQuoteHTML,
  buildQuoteTotals,
  DEFAULT_INPUT,
  escapeHtml,
  simulate,
} from './cotizador';

describe('escapeHtml', () => {
  test('neutraliza etiquetas y comillas', () => {
    expect(escapeHtml(`<b onclick="x('y')">&</b>`)).toBe(
      '&lt;b onclick=&quot;x(&#39;y&#39;)&quot;&gt;&amp;&lt;/b&gt;',
    );
  });
});

describe('buildQuoteHTML', () => {
  const simulation = simulate(DEFAULT_INPUT);
  const totals = buildQuoteTotals([{ modeloId: 31, cantidad: 1 }], true, 120);

  const html = buildQuoteHTML({
    totals,
    simulation,
    input: DEFAULT_INPUT,
    quoteNumber: 'EG-654321',
    note: '<script>alert(1)</script>',
    client: {
      name: 'Ana <img src=x>',
      phone: '300 000 0000',
      city: 'Cali',
      address: 'Cra 1 # 2-3',
    },
  });

  test('incluye folio, líneas, pintura y totales', () => {
    expect(html).toContain('N° EG-654321');
    expect(html).toContain('Extractor Eólico 31"');
    expect(html).toContain('Pintura térmica para techo');
    expect(html).toContain('IVA 19%');
    expect(html).toContain('TOTAL');
  });

  test('escapa la entrada del usuario', () => {
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x>');
    expect(html).toContain('Ana &lt;img src=x&gt;');
  });
});
