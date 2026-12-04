# Quiz de Redes de Datos

Aplicación web estática para estudiar Redes de Datos. Incluye **826 preguntas** organizadas en los parciales 1, 2 y 3. No requiere instalar dependencias ni levantar un servidor.

## Funcionalidades

- Práctica por tema, por parcial o con todo el banco.
- Simulacros Globales o por parcial: estándar, ponderado y express, con temporizador y resultados por tema.
- Retroalimentación inmediata en la práctica y explicación de las respuestas.
- Repaso de errores, preguntas marcadas y modo Supervivencia.
- Flashcards, buscador global, historial de intentos y seguimiento del progreso.
- Persistencia local en el navegador mediante `localStorage`.

## Organización y contenido

- `data.js` contiene el banco offline; los JSON son sus fuentes por tema.
- `quiz-core.js` concentra búsqueda normalizada (sin distinguir acentos) y distribución ponderada de preguntas.
- `quiz-storage.js` encapsula la persistencia, valida datos leídos y avisa en consola si el navegador bloquea o no puede interpretar el almacenamiento.
- `app.js` coordina las vistas, la interacción y los modos de práctica.

Se conservan dos enunciados idénticos en temas distintos del Parcial 1 (FCS en Acceso al medio/Unidad 2 y CIDR en IPv4/Unidad 3) para mantener la práctica contextual de cada tema. El verificador los reporta sin reducir el conteo.

## Abrir el quiz

Descargá o cloná el proyecto y abrí `index.html` en un navegador moderno. El banco completo está integrado en `data.js`, por lo que la aplicación también funciona al abrir el archivo directamente (`file://`).

Las fuentes web son opcionales: si no hay conexión, se utilizan las fuentes de respaldo del sistema.

## Publicar con GitHub Pages

1. Creá un repositorio **público** nuevo en GitHub, por ejemplo `quiz-redes`.
2. Desde la carpeta del proyecto, conectalo y subí la rama principal:

   ```sh
   git remote add origin https://github.com/<usuario>/quiz-redes.git
   git push -u origin main
   ```

3. En GitHub, abrí **Settings → Pages** y elegí desplegar desde la rama `main`, carpeta `/(root)`.
4. Guardá los cambios. GitHub Pages publicará `index.html` en la URL que indique el repositorio.

No hay un paso de build: el sitio se sirve directamente desde los archivos estáticos del repositorio.

## Comprobaciones

Con Node.js instalado, se pueden ejecutar:

```sh
node --check app.js
node check_ids.js
```

El verificador comprueba referencias de IDs, estructura y duplicados exactos de opciones, paridad entre `data.js` y los JSON, y casos de búsqueda, ponderación y persistencia.
