import type { NodeResult, Result } from 'axe-core';
import { AYUDA_EXTRA, GUIAS } from './guias.js';

export const MARCA = '<!-- revisa-a11y -->';
/** GitHub corta los comentarios en 65 536 caracteres; dejamos margen. */
const LIMITE_COMENTARIO = 60_000;
const MAX_NODOS = 5;

export type Severidad = 'critical' | 'serious' | 'moderate' | 'minor';
export type FallarDesde = Severidad | 'none';

export const SEVERIDADES: Severidad[] = ['critical', 'serious', 'moderate', 'minor'];

export const ETIQUETA: Record<Severidad, string> = {
  critical: '🔴 Crítico',
  serious: '🟠 Grave',
  moderate: '🟡 Moderado',
  minor: '⚪ Menor',
};

export interface ResultadoPagina {
  url: string;
  violaciones: Result[];
  aprobadas: number;
  /** Mensaje si la página no se pudo revisar. */
  error?: string;
}

export type Conteo = Record<Severidad, number>;

export function severidadDe(v: Pick<Result, 'impact'>): Severidad {
  return (v.impact ?? 'minor') as Severidad;
}

/** Cuenta reglas incumplidas por severidad (una regla cuenta una vez por página). */
export function contar(paginas: ResultadoPagina[]): Conteo {
  const c: Conteo = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  for (const p of paginas) for (const v of p.violaciones) c[severidadDe(v)]++;
  return c;
}

export function total(c: Conteo): number {
  return SEVERIDADES.reduce((s, k) => s + c[k], 0);
}

/** true si hay al menos un error de la severidad indicada o más grave. */
export function debeFallar(c: Conteo, desde: FallarDesde): boolean {
  if (desde === 'none') return false;
  const hasta = SEVERIDADES.indexOf(desde);
  if (hasta < 0) throw new Error(`Valor no válido para fallar-desde: "${desde}"`);
  return SEVERIDADES.slice(0, hasta + 1).some((k) => c[k] > 0);
}

/** Escapa texto que va fuera de bloques de código. */
export function escapar(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function ayuda(v: Result): string {
  return AYUDA_EXTRA[v.id] ?? v.help;
}

function bloqueCodigo(codigo: string, lenguaje = 'html'): string {
  // Evita que un ``` dentro del código cierre el bloque.
  const valla = codigo.includes('```') ? '````' : '```';
  return `${valla}${lenguaje}\n${codigo}\n${valla}`;
}

function recortar(texto: string, max = 300): string {
  return texto.length > max ? `${texto.slice(0, max)}…` : texto;
}

function selector(n: NodeResult): string {
  return n.target.map((t) => (Array.isArray(t) ? t.join(' >> ') : String(t))).join(' >> ');
}

export function formatearViolacion(v: Result): string {
  const sev = severidadDe(v);
  const n = v.nodes.length;
  const guia = GUIAS[v.id];
  const partes: string[] = [];
  partes.push(
    `<details>\n<summary>${ETIQUETA[sev]} · ${escapar(ayuda(v))} <code>${v.id}</code> · ${n} ${n === 1 ? 'elemento' : 'elementos'}</summary>\n`,
  );
  if (guia) {
    partes.push(`**Por qué importa:** ${escapar(guia.porque)}\n`);
    partes.push(`**Cómo arreglarlo:** ${escapar(guia.arreglo)}\n`);
    if (guia.ejemplo) {
      const lenguaje = /^\s*(\/\*|\.|[a-z-]+\s*\{)/.test(guia.ejemplo) ? 'css' : 'html';
      partes.push(`**Ejemplo:**\n\n${bloqueCodigo(guia.ejemplo, lenguaje)}\n`);
    }
  } else {
    partes.push(`${escapar(v.description)}\n`);
  }
  partes.push(`**Dónde está:**\n`);
  for (const nodo of v.nodes.slice(0, MAX_NODOS)) {
    partes.push(`- \`${selector(nodo).replace(/`/g, "'")}\`\n\n${bloqueCodigo(recortar(nodo.html))}\n`);
  }
  if (n > MAX_NODOS) partes.push(`- …y ${n - MAX_NODOS} más.\n`);
  partes.push(`[Más detalles de la regla (en inglés)](${v.helpUrl})\n\n</details>\n`);
  return partes.join('\n');
}

function tablaConteo(c: Conteo): string {
  const filas = SEVERIDADES.map((k) => `| ${ETIQUETA[k]} | ${c[k]} |`).join('\n');
  return `| Severidad | Reglas incumplidas |\n|---|---|\n${filas}`;
}

export interface OpcionesComentario {
  nivel: string;
  fallarDesde: FallarDesde;
}

export function construirComentario(paginas: ResultadoPagina[], op: OpcionesComentario): string {
  const c = contar(paginas);
  const t = total(c);
  const falla = debeFallar(c, op.fallarDesde);
  const errores = paginas.filter((p) => p.error);

  const salida: string[] = [MARCA, '## Revisión de accesibilidad'];
  if (t === 0 && errores.length === 0) {
    salida.push(`✅ No encontré errores de WCAG ${op.nivel} en ${paginas.length} ${paginas.length === 1 ? 'página' : 'páginas'}.`);
  } else {
    salida.push(
      `${falla ? '❌' : '⚠️'} Encontré **${t}** ${t === 1 ? 'regla incumplida' : 'reglas incumplidas'} de WCAG ${op.nivel} en ${paginas.length} ${paginas.length === 1 ? 'página' : 'páginas'}.` +
        (op.fallarDesde === 'none'
          ? ' Este check no falla por accesibilidad.'
          : falla
            ? ` El check falla porque hay errores de severidad ${ETIQUETA[op.fallarDesde]} o más.`
            : ` El check pasa porque ninguno llega a ${ETIQUETA[op.fallarDesde]}.`),
    );
    salida.push(tablaConteo(c));
  }

  for (const p of paginas) {
    salida.push(`### ${escapar(p.url)}`);
    if (p.error) {
      salida.push(`No pude revisar esta página: ${escapar(p.error)}`);
      continue;
    }
    if (p.violaciones.length === 0) {
      salida.push(`Sin errores. ${p.aprobadas} reglas pasaron.`);
      continue;
    }
    const ordenadas = [...p.violaciones].sort(
      (a, b) => SEVERIDADES.indexOf(severidadDe(a)) - SEVERIDADES.indexOf(severidadDe(b)),
    );
    salida.push(ordenadas.map(formatearViolacion).join('\n'));
    salida.push(`${p.aprobadas} reglas pasaron.`);
  }

  salida.push(
    '<sub>Revisión automática con axe-core. Las herramientas automáticas detectan solo una parte de los problemas: revisa también con teclado y lector de pantalla.</sub>',
  );

  let texto = salida.join('\n\n');
  if (texto.length > LIMITE_COMENTARIO) {
    texto =
      texto.slice(0, LIMITE_COMENTARIO) +
      '\n\n</details>\n\n**El reporte era muy largo y lo corté.** El reporte completo está en el resumen del job.';
  }
  return texto;
}
