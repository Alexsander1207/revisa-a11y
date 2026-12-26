import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';

// Chromium falso: carga las páginas de prueba en jsdom y corre la función de page.evaluate ahí.
vi.mock('playwright', () => {
  const pagina = () => {
    let dom: JSDOM;
    return {
      async goto(url: string) {
        if (url.includes('no-existe')) throw new Error('net::ERR_NAME_NOT_RESOLVED at ' + url);
        const archivo = url.split('/').pop()!;
        const html = readFileSync(new URL(`./fixtures/${archivo}`, import.meta.url), 'utf8');
        dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true });
      },
      async waitForLoadState() {
        throw new Error('Timeout 10000ms exceeded.'); // simula una SPA que nunca queda quieta
      },
      async waitForTimeout() {},
      async addScriptTag({ content }: { content: string }) {
        dom.window.eval(content);
      },
      async evaluate(fn: (a: unknown) => unknown, arg: unknown) {
        const g = globalThis as Record<string, unknown>;
        g.window = dom.window;
        g.document = dom.window.document;
        try {
          return await fn(arg);
        } finally {
          delete g.window;
          delete g.document;
        }
      },
      async close() {},
    };
  };
  return {
    chromium: {
      launch: async () => ({
        newContext: async () => ({ newPage: async () => pagina() }),
        close: async () => {},
      }),
    },
  };
});

let dir: string;
// core.summary guarda la ruta del archivo la primera vez: usamos siempre la misma y la vaciamos.
const resumen = join(mkdtempSync(join(tmpdir(), 'revisa-resumen-')), 'resumen');
function entradas(valores: Record<string, string>) {
  for (const [k, v] of Object.entries(valores)) process.env[`INPUT_${k.toUpperCase()}`] = v;
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'revisa-'));
  writeFileSync(join(dir, 'salida'), '');
  writeFileSync(resumen, '');
  process.env.GITHUB_OUTPUT = join(dir, 'salida');
  process.env.GITHUB_STEP_SUMMARY = resumen;
  process.env.RUNNER_TEMP = dir;
  entradas({ 'nivel-wcag': 'AA', 'buenas-practicas': 'false', comentar: 'false', token: 'x', pr: '' });
  process.exitCode = 0;
});

afterEach(() => {
  process.exitCode = 0;
});

describe('ejecutar (flujo completo con navegador simulado)', () => {
  it('falla el check y deja el resumen cuando hay errores graves', async () => {
    entradas({ urls: 'http://localhost/con-errores.html', 'fallar-desde': 'serious' });
    const { ejecutar } = await import('../src/main.js');
    await ejecutar();
    expect(process.exitCode).toBe(1);
    const salida = readFileSync(join(dir, 'salida'), 'utf8');
    expect(salida).toMatch(/total<<[\s\S]*7/);
    expect(readFileSync(resumen, 'utf8')).toContain('Revisión de accesibilidad');
    expect(JSON.parse(readFileSync(join(dir, 'revisa-a11y.json'), 'utf8'))[0].violaciones.length).toBe(7);
  });

  it('no falla con fallar-desde none', async () => {
    entradas({ urls: 'http://localhost/con-errores.html', 'fallar-desde': 'none' });
    const { ejecutar } = await import('../src/main.js');
    await ejecutar();
    expect(process.exitCode).toBe(0);
  });

  it('pasa con una página correcta', async () => {
    entradas({ urls: 'http://localhost/limpia.html', 'fallar-desde': 'minor' });
    const { ejecutar } = await import('../src/main.js');
    await ejecutar();
    expect(process.exitCode).toBe(0);
  });

  it('falla si una página no carga, pero revisa las demás', async () => {
    entradas({ urls: 'http://no-existe.pe/x.html\nhttp://localhost/limpia.html', 'fallar-desde': 'none' });
    const { ejecutar } = await import('../src/main.js');
    await ejecutar();
    expect(process.exitCode).toBe(1);
    const texto = readFileSync(resumen, 'utf8');
    expect(texto).toContain('No pude revisar esta página');
    expect(texto).toContain('limpia.html');
  });

  it('rechaza entradas inválidas', async () => {
    entradas({ urls: 'ftp://x.pe', 'fallar-desde': 'serious' });
    const { ejecutar } = await import('../src/main.js');
    await expect(ejecutar()).rejects.toThrow(/URL no válida/);
    entradas({ urls: 'https://x.pe', 'fallar-desde': 'alto' });
    await expect(ejecutar()).rejects.toThrow(/fallar-desde/);
  });
});
