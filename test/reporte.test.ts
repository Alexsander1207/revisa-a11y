import { describe, expect, it } from 'vitest';
import type { Result } from 'axe-core';
import {
  MARCA,
  construirComentario,
  contar,
  debeFallar,
  escapar,
  formatearViolacion,
  type ResultadoPagina,
} from '../src/reporte.js';
import { AYUDA_EXTRA, GUIAS } from '../src/guias.js';
import { leerUrls } from '../src/main.js';
import { etiquetasPara } from '../src/escaneo.js';

function violacion(id: string, impact: Result['impact'], nodos = 1): Result {
  return {
    id,
    impact,
    tags: [],
    description: `Descripción de ${id}`,
    help: `Ayuda de ${id}`,
    helpUrl: `https://dequeuniversity.com/rules/axe/4.14/${id}`,
    nodes: Array.from({ length: nodos }, (_, i) => ({
      html: `<img src="${i}.png">`,
      target: [`img:nth-child(${i + 1})`],
      any: [],
      all: [],
      none: [],
      impact,
    })),
  } as unknown as Result;
}

const pagina = (violaciones: Result[]): ResultadoPagina => ({ url: 'https://ejemplo.pe', violaciones, aprobadas: 10 });

describe('conteo y umbral', () => {
  const c = contar([pagina([violacion('image-alt', 'critical'), violacion('region', 'moderate')])]);

  it('cuenta por severidad', () => {
    expect(c).toEqual({ critical: 1, serious: 0, moderate: 1, minor: 0 });
  });

  it('falla según la severidad mínima', () => {
    expect(debeFallar(c, 'critical')).toBe(true);
    expect(debeFallar(c, 'serious')).toBe(true);
    expect(debeFallar({ critical: 0, serious: 0, moderate: 2, minor: 0 }, 'serious')).toBe(false);
    expect(debeFallar({ critical: 0, serious: 0, moderate: 2, minor: 0 }, 'moderate')).toBe(true);
    expect(debeFallar(c, 'none')).toBe(false);
  });

  it('rechaza un umbral inválido', () => {
    expect(() => debeFallar(c, 'alto' as never)).toThrow(/fallar-desde/);
  });
});

describe('formato del comentario', () => {
  it('usa la guía en español cuando existe', () => {
    const md = formatearViolacion(violacion('image-alt', 'critical'));
    expect(md).toContain('Por qué importa');
    expect(md).toContain(GUIAS['image-alt'].arreglo);
    expect(md).toContain('🔴 Crítico');
    expect(md).toContain('```html');
  });

  it('traduce reglas que axe no trae en español', () => {
    const md = formatearViolacion(violacion('select-name', 'critical'));
    expect(md).toContain(AYUDA_EXTRA['select-name']);
  });

  it('cae a la descripción si no hay guía', () => {
    const md = formatearViolacion(violacion('regla-sin-guia', 'minor'));
    expect(md).toContain('Descripción de regla-sin-guia');
    expect(md).not.toContain('Por qué importa');
  });

  it('muestra como máximo 5 elementos', () => {
    const md = formatearViolacion(violacion('image-alt', 'critical', 8));
    expect(md).toContain('…y 3 más.');
  });

  it('escapa HTML fuera de los bloques de código', () => {
    expect(escapar('<svg> & <img>')).toBe('&lt;svg&gt; &amp; &lt;img&gt;');
  });

  it('empieza con la marca para poder actualizar el mismo comentario', () => {
    const md = construirComentario([pagina([])], { nivel: 'AA', fallarDesde: 'serious' });
    expect(md.startsWith(MARCA)).toBe(true);
    expect(md).toContain('No encontré errores');
  });

  it('explica por qué pasa o falla el check', () => {
    const falla = construirComentario([pagina([violacion('image-alt', 'critical')])], { nivel: 'AA', fallarDesde: 'serious' });
    expect(falla).toContain('El check falla');
    const pasa = construirComentario([pagina([violacion('region', 'moderate')])], { nivel: 'AA', fallarDesde: 'serious' });
    expect(pasa).toContain('El check pasa');
  });

  it('informa páginas que no se pudieron revisar', () => {
    const md = construirComentario([{ url: 'https://x.pe', violaciones: [], aprobadas: 0, error: 'Timeout' }], {
      nivel: 'AA',
      fallarDesde: 'serious',
    });
    expect(md).toContain('No pude revisar esta página: Timeout');
  });

  it('corta reportes demasiado largos', () => {
    const muchas = Array.from({ length: 400 }, (_, i) => violacion(`regla-${i}`, 'serious', 5));
    const md = construirComentario([pagina(muchas)], { nivel: 'AA', fallarDesde: 'serious' });
    expect(md.length).toBeLessThan(65_536);
    expect(md).toContain('lo corté');
  });
});

describe('entradas', () => {
  it('lee URLs por línea o por coma', () => {
    expect(leerUrls('https://a.pe\n https://b.pe, https://c.pe\n\n')).toEqual(['https://a.pe', 'https://b.pe', 'https://c.pe']);
  });

  it('elige etiquetas WCAG según el nivel', () => {
    expect(etiquetasPara('A', false)).not.toContain('wcag2aa');
    expect(etiquetasPara('AA', true)).toEqual(expect.arrayContaining(['wcag2a', 'wcag22aa', 'best-practice']));
  });
});
