# Quiz de Redes de Datos

Sitio web estático para practicar y repasar Redes de Datos. Reúne **842 preguntas** de los tres parciales y funciona tanto en GitHub Pages como abriendo `index.html` directamente en un navegador.

- Sin frameworks, dependencias npm ni instalación; `build-data.js` es opcional y solo se usa al actualizar los bancos fuente.
- Los datos se guardan únicamente en el almacenamiento local del navegador; no hay cuentas ni backend.
- La tipografía web es opcional: si no hay conexión, se usan fuentes de respaldo del sistema.

## Contenido del banco

| Parcial | Tema | Preguntas |
| --- | --- | ---: |
| 1 | Arquitectura de Redes | 50 |
| 1 | Capa de acceso al medio | 47 |
| 1 | IPv4 | 39 |
| 1 | Fundamentos de redes | 40 |
| 1 | Enlace de datos y conmutación | 135 |
| 1 | Capa de Red y enrutamiento | 60 |
| **Total P1** | | **371** |
| 2 | Enrutamiento y MPLS | 57 |
| 2 | Direccionamiento IP y DHCP | 66 |
| **Total P2** | | **123** |
| 3 | Capa de Aplicación | 31 |
| 3 | Repaso integrador de redes | 108 |
| 3 | NAT / PAT | 29 |
| 3 | Banco de preguntas de repaso | 90 |
| 3 | Seguridad | 30 |
| 3 | TCP | 30 |
| 3 | Voz sobre IP | 30 |
| **Total P3** | | **348** |
| **Total** | **15 temas** | **842** |

Se conservan dos enunciados idénticos en temas distintos del Parcial 1 para practicar el concepto dentro de cada unidad: FCS aparece en Acceso al medio y Unidad 2; CIDR, en IPv4 y Unidad 3. El verificador los reporta sin quitar preguntas del total. No se detectan opciones idénticas dentro de una pregunta.

## Formas de estudiar

- **Práctica por tema:** elegí un tema y una sesión de 15 preguntas, 30 o el banco completo. Se puede mezclar el orden; las respuestas muestran si acertaste, la opción correcta y su explicación.
- **Práctica por parcial o global:** filtrá los temas y practicá lo visible en una sesión.
- **Simulacros:** elegí un parcial o el banco global:
  - *Estándar equilibrado:* 40 preguntas, repartidas entre los temas disponibles.
  - *Ponderado por tema:* 40 preguntas, proporcionales al tamaño de cada banco.
  - *Express:* 20 preguntas para un repaso más breve.

Los simulacros tienen temporizador (45 minutos; 22 para Express), permiten navegar entre preguntas y revisar el mapa antes de finalizar. Al terminar muestran la nota sobre 10, los aciertos y el desglose por tema.
- **Repasar errores:** vuelve a presentar preguntas falladas; una respuesta correcta las quita de la lista.
- **Preguntas marcadas:** guardá preguntas para volver a ellas, incluso desde los resultados de búsqueda.
- **Supervivencia:** respondé antes de que termine el contador; empieza con 30 segundos, suma 5 segundos por acierto y termina al fallar o agotar el tiempo. Mantiene tu récord.
- **Flashcards:** volteá cada tarjeta para ver la respuesta y calificá cuánto la recordás (*Difícil*, *Dudoso* o *Fácil*), con resumen de autoevaluación Leitner al final.
- **Búsqueda global:** encuentra términos en enunciados, opciones y explicaciones; no distingue mayúsculas ni acentos y permite marcar una pregunta o abrir la práctica de su tema.
- **Progreso e historial:** consulta mejores resultados por tema, temas practicados, intentos anteriores y reanuda una sesión guardada en el mismo navegador.
- **Modo Zen:** oculta distracciones. También hay sonido opcional, mezcla de preguntas/opciones y un mapa para saltar entre preguntas.
- **Carga manual:** se puede abrir un cuestionario JSON propio desde la interfaz; cada pregunta debe incluir `q`, cuatro `options`, el índice `a` y `info`.

### Atajos de teclado

En práctica y simulacro: `1`–`6` o `A`–`E` para elegir; `←` / `→` o `Enter` para navegar; `S` o `*` para marcar; `M` para mezclar en práctica; `F` para alternar flashcards; `G` para el mapa; `Z` para Zen; `Esc` para salir. En Flashcards, `Espacio` voltea la tarjeta y `1`, `2`, `3` la califican. `U` activa o silencia el sonido.

## Abrir el sitio

1. Descargá o cloná este repositorio.
2. Abrí `index.html` en un navegador moderno con JavaScript habilitado.

`data.js` contiene los bancos integrados, así que el sitio no necesita servidor y puede abrirse con `file://`. Los archivos JSON individuales se conservan como fuentes editables de cada tema.

## Organización del proyecto

- `index.html`: estructura de las vistas, controles y diálogos.
- `styles.css`: tema visual, diseño responsive, estados de foco y movimiento reducido.
- `app.js`: coordinación de la interfaz, las sesiones y los modos de estudio.
- `data.js`: bancos integrados para ejecución offline.
- `quiz-topics.js`: catálogo único de temas, archivos fuente y parciales.
- `quiz-bank-validation.js`: validación compartida de los bancos y las importaciones manuales.
- `build-data.js`: regenera `data.js` desde los JSON validados.
- `quiz-core.js`: búsqueda normalizada y cálculo de la distribución ponderada.
- `quiz-storage.js`: lectura y escritura seguras de `localStorage`, con validación y avisos ante datos corruptos o almacenamiento bloqueado.
- `redes_de_datos_*.json`: fuentes por tema; deben mantenerse sincronizadas con `data.js`.
- `check_ids.js`: verificación de IDs, preguntas, sincronización y pruebas focalizadas de utilidades.

El diseño se adapta a pantallas móviles y de escritorio, conserva foco visible y anuncia por tecnologías de asistencia los resultados de búsqueda, el progreso, la retroalimentación y los avisos.

## Verificaciones

Requieren Node.js; no hace falta instalar paquetes:

```sh
node build-data.js
node --check app.js
node --check quiz-topics.js
node --check quiz-bank-validation.js
node --check build-data.js
node --check quiz-core.js
node --check quiz-storage.js
node --check check_ids.js
node check_ids.js
```

`build-data.js` valida y regenera el bundle offline desde los JSON. `check_ids.js` comprueba IDs HTML, esquema exacto y respuestas base-0, exige cuatro opciones en los bancos P2, detecta opciones duplicadas y marcas residuales, y verifica conteos por parcial, paridad entre JSON y `data.js`, búsqueda, asignación de preguntas y manejo de almacenamiento corrupto o bloqueado.

## Publicar en GitHub Pages

El proyecto no requiere build:

1. Subí los cambios a la rama `main`:

   ```sh
   git add README.md
   git commit -m "docs: actualizar README del quiz"
   git push
   ```

2. En GitHub, abrí **Settings → Pages** y seleccioná **Deploy from a branch**, rama `main`, carpeta `/(root)`.
3. Guardá la configuración. GitHub Pages publicará el sitio en la URL indicada por el repositorio.
