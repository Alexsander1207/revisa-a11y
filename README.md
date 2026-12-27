# revisa-a11y

Revisa la accesibilidad de tu web en cada pull request y te explica **en español** qué está mal, a quién afecta y cómo arreglarlo, con un ejemplo de código.

Usa [axe-core](https://github.com/dequelabs/axe-core) en Chromium real (Playwright) contra la URL que le des, por ejemplo la vista previa que Vercel o Netlify despliegan para cada PR.

> *English summary below.*

## Ejemplo en 10 segundos

Esta página tiene errores puestos a propósito (versión resumida de [test/fixtures/con-errores.html](test/fixtures/con-errores.html)):

```html
<html>                                    <!-- sin lang -->
  <title></title>                         <!-- título vacío -->
  <img src="logo.png">                    <!-- sin texto alternativo -->
  <input type="text" name="dni">          <!-- sin etiqueta -->
  <select name="ciclo">…</select>         <!-- sin nombre -->
  <button type="submit"><svg/></button>   <!-- botón sin texto -->
  <a href="/ayuda"></a>                   <!-- enlace vacío -->
```

Y este es el comentario que revisa-a11y deja en el PR (recortado):

> ❌ Encontré **7** reglas incumplidas de WCAG AA en 1 página. El check falla porque hay errores de severidad 🟠 Grave o más.
>
> | Severidad | Reglas incumplidas |
> |---|---|
> | 🔴 Crítico | 4 |
> | 🟠 Grave | 3 |
> | 🟡 Moderado | 0 |
> | ⚪ Menor | 0 |
>
> <details open>
> <summary>🔴 Crítico · Las imágenes deben tener texto alternativo <code>image-alt</code> · 1 elemento</summary>
>
> **Por qué importa:** Un lector de pantalla no puede describir una imagen sin texto alternativo, así que la persona ciega se pierde su contenido.
>
> **Cómo arreglarlo:** Agrega alt con lo que la imagen comunica. Si es decorativa, usa alt="" para que se ignore.
>
> ```html
> <img src="logo.png" alt="Universidad Nacional del Centro del Perú">
> <img src="adorno.svg" alt="">
> ```
>
> **Dónde está:** `img` → `<img src="logo.png">`
>
> </details>
>
> <details>
> <summary>🔴 Crítico · Los botones deben tener texto discernible <code>button-name</code> · 1 elemento</summary>
>
> **Por qué importa:** Un botón sin nombre se anuncia solo como "botón": nadie sabe qué hace al presionarlo.
>
> **Cómo arreglarlo:** Pon texto dentro del botón. Si solo tiene un ícono, agrega aria-label.
>
> ```html
> <button aria-label="Cerrar menú"><svg aria-hidden="true">…</svg></button>
> ```
>
> </details>
>
> …y 5 reglas más, cada una con su explicación y ejemplo.

El comentario completo está en [docs/ejemplo-comentario.md](docs/ejemplo-comentario.md), y el CI de este repo lo genera en cada push contra esa misma página, en Chromium real.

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
      - uses: Alexsander1207/revisa-a11y@v0.1.0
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
