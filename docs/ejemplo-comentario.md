<!-- revisa-a11y -->

## Revisión de accesibilidad

❌ Encontré **7** reglas incumplidas de WCAG AA en 1 página. El check falla porque hay errores de severidad 🟠 Grave o más.

| Severidad | Reglas incumplidas |
|---|---|
| 🔴 Crítico | 4 |
| 🟠 Grave | 3 |
| 🟡 Moderado | 0 |
| ⚪ Menor | 0 |

### https://mi-proyecto-git-mi-rama.vercel.app/

<details>
<summary>🔴 Crítico · Los botones deben tener texto discernible <code>button-name</code> · 1 elemento</summary>

**Por qué importa:** Un botón sin nombre se anuncia solo como "botón": nadie sabe qué hace al presionarlo.

**Cómo arreglarlo:** Pon texto dentro del botón. Si solo tiene un ícono, agrega aria-label.

**Ejemplo:**

```html
<button aria-label="Cerrar menú"><svg aria-hidden="true">…</svg></button>
```

**Dónde está:**

- `button`

```html
<button type="submit"><svg width="16" height="16"></svg></button>
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/button-name?application=axeAPI&lang=es)

</details>

<details>
<summary>🔴 Crítico · Las imágenes deben tener texto alternativo <code>image-alt</code> · 1 elemento</summary>

**Por qué importa:** Un lector de pantalla no puede describir una imagen sin texto alternativo, así que la persona ciega se pierde su contenido.

**Cómo arreglarlo:** Agrega alt con lo que la imagen comunica. Si es decorativa, usa alt="" para que se ignore.

**Ejemplo:**

```html
<img src="logo.png" alt="Universidad Nacional del Centro del Perú">
<img src="adorno.svg" alt="">
```

**Dónde está:**

- `img`

```html
<img src="logo.png">
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/image-alt?application=axeAPI&lang=es)

</details>

<details>
<summary>🔴 Crítico · Los elementos de formulario deben tener etiquetas <code>label</code> · 1 elemento</summary>

**Por qué importa:** Sin etiqueta, quien usa lector de pantalla oye "campo de texto" y no sabe qué escribir.

**Cómo arreglarlo:** Asocia un &lt;label&gt; con el campo usando for e id, o envuelve el campo con el label. El placeholder no reemplaza a la etiqueta.

**Ejemplo:**

```html
<label for="dni">DNI</label>
<input id="dni" name="dni" inputmode="numeric">
```

**Dónde está:**

- `input`

```html
<input type="text" name="dni">
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/label?application=axeAPI&lang=es)

</details>

<details>
<summary>🔴 Crítico · Los elementos select deben tener un nombre accesible <code>select-name</code> · 1 elemento</summary>

**Por qué importa:** Sin nombre, el lector de pantalla anuncia una lista desplegable sin decir para qué sirve.

**Cómo arreglarlo:** Dale un &lt;label&gt; asociado al &lt;select&gt;, o aria-label si no hay texto visible.

**Ejemplo:**

```html
<label for="ciclo">Ciclo</label>
<select id="ciclo">…</select>
```

**Dónde está:**

- `select`

```html
<select name="ciclo"><option>VII</option></select>
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/select-name?application=axeAPI&lang=es)

</details>

<details>
<summary>🟠 Grave · Los documentos deben tener elementos &lt;title&gt; para ayudar en la navegación <code>document-title</code> · 1 elemento</summary>

**Por qué importa:** El título es lo primero que anuncia el lector de pantalla y lo que se ve en la pestaña.

**Cómo arreglarlo:** Agrega un &lt;title&gt; que describa la página.

**Ejemplo:**

```html
<title>Matrícula 2027-I | UNCP</title>
```

**Dónde está:**

- `html`

```html
<html>
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/document-title?application=axeAPI&lang=es)

</details>

<details>
<summary>🟠 Grave · El elemento &lt;html&gt; debe tener un atributo lang <code>html-has-lang</code> · 1 elemento</summary>

**Por qué importa:** Sin idioma declarado, el lector de pantalla puede leer el español con pronunciación en inglés.

**Cómo arreglarlo:** Declara el idioma en la etiqueta &lt;html&gt;.

**Ejemplo:**

```html
<html lang="es">
```

**Dónde está:**

- `html`

```html
<html>
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/html-has-lang?application=axeAPI&lang=es)

</details>

<details>
<summary>🟠 Grave · Los enlaces deben tener texto discernible <code>link-name</code> · 1 elemento</summary>

**Por qué importa:** Un enlace sin texto se anuncia como "enlace" y la persona no sabe a dónde lleva.

**Cómo arreglarlo:** Agrega texto visible o aria-label. Si el enlace es una imagen, dale alt a la imagen.

**Ejemplo:**

```html
<a href="/horarios" aria-label="Ver horarios"><img src="reloj.svg" alt=""></a>
```

**Dónde está:**

- `a`

```html
<a href="/ayuda"></a>
```

[Más detalles de la regla (en inglés)](https://dequeuniversity.com/rules/axe/4.14/link-name?application=axeAPI&lang=es)

</details>


5 reglas pasaron.

<sub>Revisión automática con axe-core. Las herramientas automáticas detectan solo una parte de los problemas: revisa también con teclado y lector de pantalla.</sub>
