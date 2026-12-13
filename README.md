# Toma

Biblioteca personal para escribir notas y guiones con imágenes y vídeos.

[Abre la aplicación](https://suliaragon.github.io/NotasYGuines/)

Las entradas y los adjuntos se guardan en IndexedDB en el navegador actual. Para trasladarlos a otro dispositivo o conservar una copia antes de borrar los datos del sitio, usa **Exportar biblioteca** e **Importar copia** al final de la página. Los vídeos de YouTube requieren conexión.

## Desarrollo

Con Node 24 y pnpm 11, ejecuta `pnpm install --frozen-lockfile` y `pnpm dev`. Para generar la web estática, usa `pnpm build`. La carpeta de salida es `dist/`.

El flujo de GitHub Actions calcula la ruta base a partir de GITHUB_REPOSITORY y publica al actualizar main.
