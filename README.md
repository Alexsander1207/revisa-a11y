# revisa-a11y

Revisa la accesibilidad de tu web en cada pull request y te explica **en español** qué está mal, a quién afecta y cómo arreglarlo, con un ejemplo de código.

Usa [axe-core](https://github.com/dequelabs/axe-core) en Chromium real (Playwright) contra la URL que le des, por ejemplo la vista previa que Vercel o Netlify despliegan para cada PR.

> *English summary below.*

## Qué deja en tu PR

Un solo comentario que se actualiza en cada push, con:

- Un resumen por severidad (crítico, grave, moderado, menor).
- Por cada regla incumplida: **por qué importa**, **cómo arreglarlo**, un **ejemplo** corregido y los elementos donde ocurre.
- Si el check pasa o falla, y por qué.

Mira un [ejemplo de comentario](docs/ejemplo-comentario.md).

## Qué la diferencia

- **Guías de arreglo en español.** axe-core trae una traducción que dice qué está mal, pero no cómo arreglarlo. revisa-a11y agrega la explicación y un ejemplo para las reglas más comunes (contraste, texto alternativo, etiquetas, nombres de botones y enlaces, idioma, encabezados, landmarks, ARIA, tamaño táctil y más).
- **Traducción completa.** El español de axe-core 4.14 deja 25 de 105 reglas en inglés. revisa-a11y las traduce.
- **Umbral claro.** Tú decides desde qué severidad falla el check.

## Uso rápido

```yaml
name: Accesibilidad
on: pull_request

permissions:
  contents: read
  pull-requests: write

jobs:
  revisar:
    runs-on: ubuntu-latest
    steps:
      - uses: Alexsander1207/revisa-a11y@v0
        with:
          urls: https://mi-sitio.pe
```

### Con las vistas previas de Vercel

Vercel avisa a GitHub cuando termina un despliegue. revisa-a11y encuentra el PR del commit desplegado y comenta ahí. Copia [`ejemplos/vercel-preview.yml`](ejemplos/vercel-preview.yml) en `.github/workflows/`.

## Entradas

| Entrada | Por defecto | Qué hace |
|---|---|---|
| `urls` | (obligatoria) | Una o varias URLs, una por línea o separadas por coma. |
| `nivel-wcag` | `AA` | `A` o `AA`. Incluye WCAG 2.0, 2.1 y 2.2. |
| `fallar-desde` | `serious` | Severidad mínima que hace fallar el check: `critical`, `serious`, `moderate`, `minor` o `none`. |
| `buenas-practicas` | `false` | Suma las buenas prácticas de axe que no son WCAG. |
| `comentar` | `true` | Deja o actualiza el comentario en el PR. |
| `pr` | (vacío) | Número de PR a comentar, si no se puede deducir del evento. |
| `token` | `github.token` | Token con permiso `pull-requests: write`. |

## Salidas

| Salida | Qué contiene |
|---|---|
| `total` | Total de reglas incumplidas. |
| `criticos` | Reglas incumplidas críticas. |
| `graves` | Reglas incumplidas graves. |
| `reporte` | Ruta al reporte completo en JSON. |

El reporte también queda en el resumen del job, aunque el PR venga de un fork y no se pueda comentar.

## Límites

- Las herramientas automáticas detectan solo una parte de los problemas de accesibilidad. Prueba también con teclado y con un lector de pantalla.
- Las páginas detrás de un login no se revisan en esta versión.
- Las reglas sin guía propia muestran la descripción traducida y el enlace a la documentación de Deque (en inglés).

## Desarrollo

```bash
npm ci
npm test        # pruebas con axe-core real sobre HTML de prueba (jsdom)
npm run build   # compila a dist/, que se sube al repo
```

El workflow de CI corre además la Action completa en Chromium real contra las páginas de `test/fixtures`.

## Hoja de ruta

- v0.2: comentar solo los errores nuevos frente a la rama base.
- Más guías de arreglo.
- Reporte SARIF para Code Scanning.

---

## English summary

**revisa-a11y** is a GitHub Action that runs axe-core (WCAG A/AA) in real Chromium against one or more URLs, such as your Vercel preview, and posts a single sticky PR comment **in Spanish**. For each failed rule, it explains why it matters, how to fix it and shows a corrected code example. It also fills in the 25 rules that axe-core's Spanish locale leaves untranslated, and fails the check based on a severity threshold you choose (`fallar-desde`). Inputs and outputs are listed in the tables above.

Licencia: MIT.
