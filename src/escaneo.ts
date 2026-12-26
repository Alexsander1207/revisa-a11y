import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { AxeResults, Locale } from 'axe-core';

const require = createRequire(import.meta.url);

export type NivelWcag = 'A' | 'AA';

/** Etiquetas de axe-core que corresponden a cada nivel WCAG. */
export function etiquetasPara(nivel: NivelWcag, buenasPracticas: boolean): string[] {
  const a = ['wcag2a', 'wcag21a', 'wcag22a'];
  const aa = ['wcag2aa', 'wcag21aa', 'wcag22aa'];
  const etiquetas = nivel === 'A' ? a : [...a, ...aa];
  return buenasPracticas ? [...etiquetas, 'best-practice'] : etiquetas;
}

export function codigoAxe(): string {
  return readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
}

export function localeEs(): Locale {
  return JSON.parse(readFileSync(require.resolve('axe-core/locales/es.json'), 'utf8')) as Locale;
}

export interface ParametrosAxe {
  locale: Locale;
  etiquetas: string[];
}

/**
 * Corre dentro de la página. Se pasa a page.evaluate o se llama con el window de jsdom,
 * así que no puede usar nada de fuera de su propio cuerpo.
 */
export async function correrAxeEnVentana(
  win: { axe: typeof import('axe-core'); document: Document },
  { locale, etiquetas }: ParametrosAxe,
): Promise<AxeResults> {
  win.axe.configure({ locale });
  return win.axe.run(win.document, {
    runOnly: { type: 'tag', values: etiquetas },
    resultTypes: ['violations'],
  });
}

export interface InfoPagina {
  titulo: string;
  elementos: number;
  h1: string;
}

/** Página mínima que necesitamos de Playwright (facilita los tests). */
export interface PaginaNavegador {
  goto(url: string, op: { waitUntil: 'load'; timeout: number }): Promise<unknown>;
  waitForLoadState(estado: 'networkidle', op: { timeout: number }): Promise<unknown>;
  waitForTimeout(ms: number): Promise<unknown>;
  addScriptTag(op: { content: string }): Promise<unknown>;
  evaluate<R, A>(fn: (arg: A) => R | Promise<R>, arg: A): Promise<R>;
}

export async function escanearUrl(
  pagina: PaginaNavegador,
  url: string,
  params: ParametrosAxe,
  timeoutMs = 60_000,
): Promise<{ resultados: AxeResults; info: InfoPagina }> {
  await pagina.goto(url, { waitUntil: 'load', timeout: timeoutMs });
  // Muchas SPA nunca quedan sin tráfico (cámara, PWA, sondeos): esperamos un rato y seguimos.
  try {
    await pagina.waitForLoadState('networkidle', { timeout: 10_000 });
  } catch {
    // Sin red quieta tras 10 s: revisamos igual.
  }
  await pagina.waitForTimeout(1_000);
  const info = await pagina.evaluate(() => ({
    titulo: document.title,
    elementos: document.body ? document.body.querySelectorAll('*').length : 0,
    h1: document.querySelector('h1')?.textContent?.trim() ?? '',
  }), undefined);
  await pagina.addScriptTag({ content: codigoAxe() });
  const resultados = await pagina.evaluate(async ({ locale, etiquetas }: ParametrosAxe) => {
    const w = window as unknown as { axe: typeof import('axe-core') };
    w.axe.configure({ locale });
    return w.axe.run(document, {
      runOnly: { type: 'tag', values: etiquetas },
      resultTypes: ['violations'],
    });
  }, params);
  return { resultados, info };
}
