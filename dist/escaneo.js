import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
/** Etiquetas de axe-core que corresponden a cada nivel WCAG. */
export function etiquetasPara(nivel, buenasPracticas) {
    const a = ['wcag2a', 'wcag21a', 'wcag22a'];
    const aa = ['wcag2aa', 'wcag21aa', 'wcag22aa'];
    const etiquetas = nivel === 'A' ? a : [...a, ...aa];
    return buenasPracticas ? [...etiquetas, 'best-practice'] : etiquetas;
}
export function codigoAxe() {
    return readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
}
export function localeEs() {
    return JSON.parse(readFileSync(require.resolve('axe-core/locales/es.json'), 'utf8'));
}
/**
 * Corre dentro de la página. Se pasa a page.evaluate o se llama con el window de jsdom,
 * así que no puede usar nada de fuera de su propio cuerpo.
 */
export async function correrAxeEnVentana(win, { locale, etiquetas }) {
    win.axe.configure({ locale });
    return win.axe.run(win.document, {
        runOnly: { type: 'tag', values: etiquetas },
        resultTypes: ['violations'],
    });
}
export async function escanearUrl(pagina, url, params, timeoutMs = 60_000) {
    await pagina.goto(url, { waitUntil: 'load', timeout: timeoutMs });
    // Muchas SPA nunca quedan sin tráfico (cámara, PWA, sondeos): esperamos un rato y seguimos.
    try {
        await pagina.waitForLoadState('networkidle', { timeout: 10_000 });
    }
    catch {
        // Sin red quieta tras 10 s: revisamos igual.
    }
    await pagina.waitForTimeout(1_000);
    const info = await pagina.evaluate(() => ({
        titulo: document.title,
        elementos: document.body ? document.body.querySelectorAll('*').length : 0,
        h1: document.querySelector('h1')?.textContent?.trim() ?? '',
    }), undefined);
    await pagina.addScriptTag({ content: codigoAxe() });
    const resultados = await pagina.evaluate(async ({ locale, etiquetas }) => {
        const w = window;
        w.axe.configure({ locale });
        return w.axe.run(document, {
            runOnly: { type: 'tag', values: etiquetas },
            resultTypes: ['violations'],
        });
    }, params);
    return { resultados, info };
}
