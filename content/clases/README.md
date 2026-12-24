# Contenido escrito de las clases

Cada clase tiene un archivo Markdown que se muestra debajo de su vídeo:

    content/clases/<slug del curso>/<título de la clase>.md

El nombre es el título de la clase en minúsculas, sin acentos y con guiones:
"Cómo pedir reseñas" → `como-pedir-resenas.md`. **Si cambias el título de una
clase, renombra también su archivo.** Si falta, se muestra la descripción corta.

**El panel de administración manda sobre estos archivos.** Al guardar una clase
en /admin/contenido, su texto pasa a la base de datos y el archivo deja de usarse.

No repitas el título de la clase: la página ya lo pone. Puedes usar:

| Para             | Escribe                |
| ---------------- | ---------------------- |
| Título           | `## Título`            |
| Subtítulo        | `### Subtítulo`        |
| Lista            | `- punto`              |
| Lista numerada   | `1. paso`              |
| Lista de tareas  | `- [ ] tarea`          |
| Negrita          | `**texto**`            |
| Enlace           | `[texto](https://...)` |
| Cuadro destacado | `> texto`              |
