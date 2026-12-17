# Sitio web del CCIESAM

Sitio del Centro Cultural de Ingeniería Eléctrica Santiago Antúnez de Mayolo (FIEE · UNI), publicado con GitHub Pages.

## Cómo editar el contenido

Todo el contenido está en la carpeta **`data/`**. Para cambiar algo, abre el archivo en GitHub, pulsa el lápiz ✏️, edita y pulsa **Commit changes**. La página se actualiza sola en 1 o 2 minutos.

| Archivo | Qué contiene |
|---|---|
| `data/eventos.json` | Noticias (comunicados y eventos). `publicado` = fecha en que se publicó (`AAAA-MM-DD`); ordena la lista. `fecha` y `hora` = cuándo es el evento (opcional); cuando ese día pasa, el botón de inscripción o reunión se oculta solo. |
| `data/cursos.json` | **Los 112 cursos** (49 obligatorios + 63 electivos): `codigo`, `descripcion` y `enlace`. Pega en `enlace` la carpeta de Drive del curso y su tarjeta mostrará el botón **Ver archivos**. Los obligatorios en Materiales, los electivos en Cursos de carrera. |
| `data/materiales.json` | Carpeta de Drive de cada ciclo. Si un curso obligatorio aún no tiene `enlace` propio, su botón abre la carpeta del ciclo. |
| `data/junta.json` | Junta directiva en orden: las 4 primeras personas salen arriba. |
| `data/config.json` | Correo, redes sociales, texto de bienvenida, título de la junta y logo. |
| `data/malla.json` | Malla curricular 2018-II (49 cursos obligatorios con prerrequisitos). |
| `data/electivos.json` | Los 63 cursos electivos del plan, con créditos, prerrequisitos y área (`grupo`). Los usa la pestaña Plan de estudios (`plan.html`). |

Ejemplo de un evento nuevo (copia el bloque, pégalo dentro de los corchetes `[ ]` y sepáralo de los demás con una coma):

```json
{
  "publicado": "2027-03-28",
  "fecha": "2027-04-10",
  "hora": "6:00 p. m.",
  "titulo": "Charla: protección de sistemas de potencia",
  "lugar": "Auditorio FIEE",
  "descripcion": "Texto corto del evento.",
  "enlace": "https://forms.gle/...",
  "boton": "Inscribirme",
  "imagen": "fotos/charla-proteccion.jpg"
}
```

**Imágenes:** súbelas a la carpeta `fotos/` (Add file → Upload files) y escribe `fotos/nombre.jpg` en el campo `imagen` o `foto`. También sirve un enlace de Google Drive compartido como "Cualquier persona con el enlace". Prefiere JPG o WebP de menos de 300 KB para que cargue rápido en celular.

**Cuidado con el formato JSON:** cada texto va entre comillas dobles, los elementos se separan con comas y no debe quedar una coma después del último. Si la página deja de mostrar una sección, revisa ese archivo en https://jsonlint.com.

## Estructura

```
index.html        estructura y diagrama unifilar
css/style.css     diseño
js/script.js      lee data/*.json y dibuja la página
data/             contenido editable
fotos/            imágenes del sitio
```

## Prácticas y empleo (`data/practicas.json`)
- `actualizado`: fecha de la última revisión (AAAA-MM-DD).
- `segmentos`: rol de cada parte del sistema eléctrico y empresas de referencia (GEN, TRA, DIS, OPE, REG, FAB).
- `convocatorias`: avisos abiertos. Campos: `empresa`, `segmento` (id), `puesto`, `para` (ciclo o egresado), `lugar`, `enlace`, `visto` (AAAA-MM-DD).
- Una tarea programada de Claude revisa las fuentes cada 2 días y actualiza este archivo.

## Investigación (`data/investigacion.json`)
- `lineas`, `pasos`: textos de la sección.
- `congresos`: `nombre`, `desc`, `inicio`/`fin` (AAAA-MM-DD), `lugar`, `cierre` (fecha límite de envío; vacío = por anunciar), `alcance`, `enlace`. El estado (abierto/cerrado) se calcula solo con la fecha de hoy.
- `accesos`: bases de datos (`tipo`: "UNI" o "Libre").
- `papers`: `titulo`, `autores`, `fuente`, `por_que`, `tema`, `enlace` (DOI), `abierto` (true si es de acceso abierto).

## Software (`data/software.json`)
Cada programa: `nombre`, `cat` (CAL, POT, TRA, ELE, CAD), `uso`, `licencia` (LIB = libre, EST = gratis para estudiantes, COM = comercial), `lic_txt`, `web` (sitio oficial), `color`, `archivos` (enlace a la carpeta de Drive con instalador y guía; vacío = "próximamente") y `guia`.

## Mapa del SEIN (`data/sein.json`)
- `centrales`: `nombre`, `tipo` (HID, TER, SOL, EOL), `mw`, `empresa`, `region`, `lat`, `lon`, `dato`.
- `subestaciones`: `id`, `nombre`, `lat`, `lon` (500 kV).
- `lineas`: `nombre`, `via` (lista de ids de subestaciones en orden), `desc`.
- El contorno del Perú está en `data/peru.geo.json` (Natural Earth, dominio público) y Leaflet en `vendor/leaflet/` (licencia BSD-2).
