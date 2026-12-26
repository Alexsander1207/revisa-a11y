import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { codigoAxe, correrAxeEnVentana, etiquetasPara, localeEs } from '../src/escaneo.js';
import { construirComentario } from '../src/reporte.js';

// jsdom no pinta la página: axe no puede medir contraste aquí. En el runner se usa Chromium real.
async function revisar(archivo: string) {
  const html = readFileSync(new URL(`./fixtures/${archivo}`, import.meta.url), 'utf8');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
  dom.window.eval(codigoAxe());
  return correrAxeEnVentana(dom.window as never, { locale: localeEs(), etiquetas: etiquetasPara('AA', false) });
}

describe('axe-core real sobre HTML de prueba', () => {
  it('encuentra los errores sembrados y los reporta en español', async () => {
    const r = await revisar('con-errores.html');
    const ids = r.violations.map((v) => v.id).sort();
    expect(ids).toEqual(expect.arrayContaining(['button-name', 'html-has-lang', 'image-alt', 'label', 'link-name', 'select-name']));
    const md = construirComentario([{ url: 'con-errores.html', violaciones: r.violations, aprobadas: r.passes.length }], {
      nivel: 'AA',
      fallarDesde: 'serious',
    });
    expect(md).toContain('Las imágenes deben tener texto alternativo'); // texto del locale es de axe
    expect(md).toContain('Los elementos select deben tener un nombre accesible'); // traducción propia
    expect(md).toContain('El check falla');
  });

  it('no reporta errores en una página correcta', async () => {
    const r = await revisar('limpia.html');
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
});
