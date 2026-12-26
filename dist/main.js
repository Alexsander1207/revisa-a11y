import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as core from '@actions/core';
import * as github from '@actions/github';
import { chromium } from 'playwright';
import { escanearUrl, etiquetasPara, localeEs } from './escaneo.js';
import { MARCA, construirComentario, contar, debeFallar, total, } from './reporte.js';
const FALLAR_VALIDOS = ['critical', 'serious', 'moderate', 'minor', 'none'];
export function leerUrls(texto) {
    return texto
        .split(/[\n,]/)
        .map((u) => u.trim())
        .filter(Boolean);
}
function leerEntradas() {
    const urls = leerUrls(core.getInput('urls', { required: true }));
    if (urls.length === 0)
        throw new Error('Indica al menos una URL en "urls".');
    for (const u of urls) {
        const p = new URL(u);
        if (p.protocol !== 'http:' && p.protocol !== 'https:')
            throw new Error(`URL no válida: ${u}`);
    }
    const nivel = (core.getInput('nivel-wcag') || 'AA').toUpperCase();
    if (nivel !== 'A' && nivel !== 'AA')
        throw new Error('nivel-wcag debe ser A o AA.');
    const fallarDesde = (core.getInput('fallar-desde') || 'serious');
    if (!FALLAR_VALIDOS.includes(fallarDesde)) {
        throw new Error(`fallar-desde debe ser uno de: ${FALLAR_VALIDOS.join(', ')}.`);
    }
    return {
        urls,
        nivel: nivel,
        fallarDesde,
        buenasPracticas: core.getBooleanInput('buenas-practicas'),
        comentar: core.getBooleanInput('comentar'),
        token: core.getInput('token'),
        pr: core.getInput('pr'),
    };
}
/**
 * Número del PR a comentar: el del evento pull_request, el que se pase en "pr",
 * o el PR abierto que contiene el commit (útil con deployment_status de Vercel).
 */
async function numeroDePr(octokit, prEntrada) {
    if (prEntrada) {
        const n = Number(prEntrada);
        if (!Number.isInteger(n) || n <= 0)
            throw new Error(`"pr" debe ser un número de PR: ${prEntrada}`);
        return n;
    }
    const delEvento = github.context.payload.pull_request?.number;
    if (delEvento)
        return delEvento;
    const sha = github.context.payload.deployment?.sha ?? github.context.sha;
    if (!sha)
        return undefined;
    const { owner, repo } = github.context.repo;
    const { data } = await octokit.rest.repos.listPullRequestsAssociatedWithCommit({ owner, repo, commit_sha: sha });
    return data.find((p) => p.state === 'open')?.number;
}
async function publicarComentario(token, prEntrada, cuerpo) {
    const octokit = github.getOctokit(token);
    const { owner, repo } = github.context.repo;
    try {
        const numero = await numeroDePr(octokit, prEntrada);
        if (!numero) {
            core.info('No encontré un PR abierto para este commit: no dejo comentario.');
            return;
        }
        const comentarios = await octokit.paginate(octokit.rest.issues.listComments, {
            owner,
            repo,
            issue_number: numero,
            per_page: 100,
        });
        const previo = comentarios.find((c) => c.body?.startsWith(MARCA));
        if (previo) {
            await octokit.rest.issues.updateComment({ owner, repo, comment_id: previo.id, body: cuerpo });
        }
        else {
            await octokit.rest.issues.createComment({ owner, repo, issue_number: numero, body: cuerpo });
        }
        core.info(`Reporte publicado en el PR #${numero}.`);
    }
    catch (e) {
        // En PRs desde forks el token no puede escribir: no tumbamos el check por eso.
        core.warning(`No pude comentar en el PR (${e.message}). ¿El workflow tiene "permissions: pull-requests: write"? El reporte está en el resumen del job.`);
    }
}
export async function ejecutar() {
    const e = leerEntradas();
    const params = { locale: localeEs(), etiquetas: etiquetasPara(e.nivel, e.buenasPracticas) };
    const paginas = [];
    const navegador = await chromium.launch();
    try {
        // bypassCSP: sitios con Content-Security-Policy estricta bloquean el script de axe que inyectamos.
        const contexto = await navegador.newContext({ locale: 'es-PE', bypassCSP: true });
        for (const url of e.urls) {
            const pagina = await contexto.newPage();
            try {
                core.info(`Revisando ${url}…`);
                const { resultados: r, info } = await escanearUrl(pagina, url, params);
                core.info(`  Título: "${info.titulo}" · h1: "${info.h1}" · ${info.elementos} elementos en el body.`);
                if (info.elementos < 10) {
                    core.warning(`${url} tiene solo ${info.elementos} elementos: ¿la página terminó de cargar? El resultado puede no ser real.`);
                }
                paginas.push({ url, violaciones: r.violations, aprobadas: r.passes.length });
                core.info(`  ${r.violations.length} reglas incumplidas, ${r.passes.length} reglas pasaron.`);
            }
            catch (err) {
                const mensaje = err.message.split('\n')[0];
                core.warning(`No pude revisar ${url}: ${mensaje}`);
                paginas.push({ url, violaciones: [], aprobadas: 0, error: mensaje });
            }
            finally {
                await pagina.close();
            }
        }
    }
    finally {
        await navegador.close();
    }
    const cuerpo = construirComentario(paginas, { nivel: e.nivel, fallarDesde: e.fallarDesde });
    const c = contar(paginas);
    const ruta = join(process.env.RUNNER_TEMP ?? process.cwd(), 'revisa-a11y.json');
    writeFileSync(ruta, JSON.stringify(paginas, null, 2));
    core.setOutput('total', String(total(c)));
    core.setOutput('criticos', String(c.critical));
    core.setOutput('graves', String(c.serious));
    core.setOutput('reporte', ruta);
    await core.summary.addRaw(cuerpo.replace(MARCA, '')).write();
    if (e.comentar)
        await publicarComentario(e.token, e.pr, cuerpo);
    const sinRevisar = paginas.filter((p) => p.error);
    if (sinRevisar.length > 0) {
        core.setFailed(`No pude revisar ${sinRevisar.length} de ${paginas.length} páginas.`);
    }
    else if (debeFallar(c, e.fallarDesde)) {
        core.setFailed(`Hay errores de accesibilidad de severidad "${e.fallarDesde}" o más.`);
    }
}
