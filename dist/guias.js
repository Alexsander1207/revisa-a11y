/**
 * Textos propios de revisa-a11y.
 *
 * - `AYUDA_EXTRA`: traducción del "help" de las reglas que axe-core 4.14 no trae
 *   traducidas en su locale es.json.
 * - `GUIAS`: para las reglas más comunes, por qué importa, cómo arreglarlo y un
 *   ejemplo. Las reglas sin guía muestran solo la ayuda traducida y el enlace a
 *   la documentación de Deque.
 */
export const AYUDA_EXTRA = {
    'aria-braille-equivalent': 'Los atributos aria-braille deben tener un equivalente que no sea braille',
    'aria-command-name': 'Los comandos ARIA deben tener un nombre accesible',
    'aria-conditional-attr': 'Los atributos ARIA deben usarse como lo indica el rol del elemento',
    'aria-deprecated-role': 'No se deben usar roles ARIA obsoletos',
    'aria-dialog-name': 'Los diálogos ARIA (dialog y alertdialog) deberían tener un nombre accesible',
    'aria-meter-name': 'Los elementos ARIA meter deben tener un nombre accesible',
    'aria-progressbar-name': 'Las barras de progreso ARIA deben tener un nombre accesible',
    'aria-prohibited-attr': 'Los elementos solo deben usar atributos ARIA permitidos',
    'aria-roledescription': 'aria-roledescription debe ir en elementos con un rol semántico',
    'aria-tab-name': 'Las pestañas ARIA (tab) deben tener un nombre accesible',
    'aria-text': 'Un elemento con role="text" no debería tener descendientes enfocables',
    'aria-tooltip-name': 'Los tooltips ARIA deben tener un nombre accesible',
    'aria-treeitem-name': 'Los elementos ARIA treeitem deberían tener un nombre accesible',
    'empty-table-header': 'Los encabezados de tabla no deberían estar vacíos',
    'frame-focusable-content': 'Los frames con contenido enfocable no deben tener tabindex="-1"',
    'identical-links-same-purpose': 'Los enlaces con el mismo nombre deben tener un propósito similar',
    'landmark-no-duplicate-main': 'El documento no debería tener más de un landmark main',
    'meta-refresh-no-exceptions': 'No se debe usar una recarga automática con retraso',
    'nested-interactive': 'Los controles interactivos no deben estar anidados',
    'no-autoplay-audio': 'Los elementos <video> o <audio> no deben reproducir sonido automáticamente',
    'presentation-role-conflict': 'Los elementos marcados como presentacionales deben ignorarse de forma consistente',
    'select-name': 'Los elementos select deben tener un nombre accesible',
    'summary-name': 'Los elementos summary deben tener texto visible',
    'svg-img-alt': 'Los <svg> con rol img o image deben tener texto alternativo',
    'target-size': 'Todas las zonas táctiles deben medir 24 px o dejar espacio suficiente alrededor',
};
export const GUIAS = {
    'color-contrast': {
        porque: 'Las personas con baja visión o que usan el celular al sol no pueden leer texto con poco contraste.',
        arreglo: 'Oscurece el texto o aclara el fondo hasta llegar a 4.5:1 (3:1 si el texto es grande o negrita de 18.66 px o más).',
        ejemplo: '/* Antes: #999 sobre #fff (2.8:1) */\n.precio { color: #595959; } /* 7:1 */',
    },
    'image-alt': {
        porque: 'Un lector de pantalla no puede describir una imagen sin texto alternativo, así que la persona ciega se pierde su contenido.',
        arreglo: 'Agrega alt con lo que la imagen comunica. Si es decorativa, usa alt="" para que se ignore.',
        ejemplo: '<img src="logo.png" alt="Universidad Nacional del Centro del Perú">\n<img src="adorno.svg" alt="">',
    },
    'label': {
        porque: 'Sin etiqueta, quien usa lector de pantalla oye "campo de texto" y no sabe qué escribir.',
        arreglo: 'Asocia un <label> con el campo usando for e id, o envuelve el campo con el label. El placeholder no reemplaza a la etiqueta.',
        ejemplo: '<label for="dni">DNI</label>\n<input id="dni" name="dni" inputmode="numeric">',
    },
    'select-name': {
        porque: 'Sin nombre, el lector de pantalla anuncia una lista desplegable sin decir para qué sirve.',
        arreglo: 'Dale un <label> asociado al <select>, o aria-label si no hay texto visible.',
        ejemplo: '<label for="ciclo">Ciclo</label>\n<select id="ciclo">…</select>',
    },
    'button-name': {
        porque: 'Un botón sin nombre se anuncia solo como "botón": nadie sabe qué hace al presionarlo.',
        arreglo: 'Pon texto dentro del botón. Si solo tiene un ícono, agrega aria-label.',
        ejemplo: '<button aria-label="Cerrar menú"><svg aria-hidden="true">…</svg></button>',
    },
    'link-name': {
        porque: 'Un enlace sin texto se anuncia como "enlace" y la persona no sabe a dónde lleva.',
        arreglo: 'Agrega texto visible o aria-label. Si el enlace es una imagen, dale alt a la imagen.',
        ejemplo: '<a href="/horarios" aria-label="Ver horarios"><img src="reloj.svg" alt=""></a>',
    },
    'html-has-lang': {
        porque: 'Sin idioma declarado, el lector de pantalla puede leer el español con pronunciación en inglés.',
        arreglo: 'Declara el idioma en la etiqueta <html>.',
        ejemplo: '<html lang="es">',
    },
    'html-lang-valid': {
        porque: 'Un código de idioma inválido hace que el lector de pantalla elija mal la voz.',
        arreglo: 'Usa un código BCP 47 válido, como es o es-PE.',
        ejemplo: '<html lang="es-PE">',
    },
    'document-title': {
        porque: 'El título es lo primero que anuncia el lector de pantalla y lo que se ve en la pestaña.',
        arreglo: 'Agrega un <title> que describa la página.',
        ejemplo: '<title>Matrícula 2027-I | UNCP</title>',
    },
    'heading-order': {
        porque: 'Quien navega por encabezados se confunde si salta de h1 a h4: parece que falta contenido.',
        arreglo: 'Baja de nivel de uno en uno (h1, h2, h3). Si solo quieres otro tamaño, cámbialo con CSS.',
    },
    'empty-heading': {
        porque: 'Un encabezado vacío aparece en la lista de encabezados del lector de pantalla sin decir nada.',
        arreglo: 'Ponle texto o quita el encabezado si solo servía para dar espacio.',
    },
    'page-has-heading-one': {
        porque: 'El h1 le dice a quien navega por encabezados de qué trata la página.',
        arreglo: 'Agrega un único <h1> con el tema principal de la página.',
        ejemplo: '<h1>Selecciona tus cursos</h1>',
    },
    'landmark-one-main': {
        porque: 'Sin <main>, quien usa lector de pantalla no puede saltar directo al contenido.',
        arreglo: 'Envuelve el contenido principal en un único <main>.',
        ejemplo: '<main id="contenido">…</main>',
    },
    'landmark-no-duplicate-main': {
        porque: 'Dos <main> confunden sobre cuál es el contenido principal.',
        arreglo: 'Deja un solo <main> por página.',
    },
    'region': {
        porque: 'El contenido fuera de landmarks no se encuentra al saltar por regiones.',
        arreglo: 'Pon todo el contenido dentro de header, nav, main, aside o footer.',
    },
    'list': {
        porque: 'Una lista mal armada se anuncia con un número de elementos incorrecto.',
        arreglo: '<ul> y <ol> solo pueden tener <li> (o script/template) como hijos directos.',
    },
    'listitem': {
        porque: 'Un <li> suelto no se anuncia como parte de una lista.',
        arreglo: 'Pon cada <li> dentro de un <ul> o <ol>.',
    },
    'duplicate-id-aria': {
        porque: 'Si dos elementos comparten id, las etiquetas y descripciones ARIA apuntan al equivocado.',
        arreglo: 'Haz que cada id usado por aria-labelledby, aria-describedby o label sea único.',
    },
    'aria-required-attr': {
        porque: 'Un rol ARIA sin sus atributos obligatorios no comunica su estado (por ejemplo, si un checkbox está marcado).',
        arreglo: 'Agrega los atributos que el rol exige o usa el elemento HTML nativo.',
        ejemplo: '<div role="checkbox" aria-checked="false" tabindex="0">Acepto</div>\n<!-- Mejor: <input type="checkbox"> -->',
    },
    'aria-valid-attr-value': {
        porque: 'Un valor ARIA inválido se ignora o se anuncia mal.',
        arreglo: 'Revisa el valor: por ejemplo, aria-expanded solo acepta "true" o "false", y los id referenciados deben existir.',
    },
    'aria-hidden-focus': {
        porque: 'Con teclado se llega a un elemento que el lector de pantalla no anuncia: la persona queda en un lugar "invisible".',
        arreglo: 'Quita aria-hidden o saca el elemento del orden de tabulación (tabindex="-1", o inert en el contenedor).',
        ejemplo: '<div aria-hidden="true" inert>…</div>',
    },
    'nested-interactive': {
        porque: 'Un botón dentro de un enlace (o al revés) se anuncia mal y no se sabe qué se activa.',
        arreglo: 'Separa los controles: un elemento interactivo no debe contener otro.',
    },
    'target-size': {
        porque: 'Las personas con temblor o movilidad reducida fallan al tocar objetivos pequeños.',
        arreglo: 'Haz que la zona táctil mida al menos 24×24 px, o deja ese espacio libre alrededor.',
        ejemplo: '.icono-boton { min-width: 24px; min-height: 24px; }',
    },
    'meta-viewport': {
        porque: 'Bloquear el zoom impide que las personas con baja visión amplíen la página en el celular.',
        arreglo: 'Quita user-scalable=no y maximum-scale menor a 5 del meta viewport.',
        ejemplo: '<meta name="viewport" content="width=device-width, initial-scale=1">',
    },
    'frame-title': {
        porque: 'Un iframe sin título se anuncia como "frame" sin decir qué contiene.',
        arreglo: 'Agrega title al iframe.',
        ejemplo: '<iframe src="mapa.html" title="Mapa del campus"></iframe>',
    },
    'svg-img-alt': {
        porque: 'Un SVG con rol de imagen sin texto alternativo se anuncia vacío.',
        arreglo: 'Agrega aria-label o un <title> dentro del SVG.',
        ejemplo: '<svg role="img" aria-label="Gráfico de vacantes por curso">…</svg>',
    },
    'scrollable-region-focusable': {
        porque: 'Quien usa solo teclado no puede desplazar una zona con scroll que no recibe foco.',
        arreglo: 'Agrega tabindex="0" a la región desplazable y dale un nombre.',
        ejemplo: '<div tabindex="0" role="region" aria-label="Lista de cursos" style="overflow:auto">…</div>',
    },
    'tabindex': {
        porque: 'Un tabindex mayor a 0 cambia el orden natural del teclado y desorienta.',
        arreglo: 'Usa solo tabindex="0" o "-1" y ordena el HTML en el orden lógico.',
    },
};
