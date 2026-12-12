# Más que Polleras — design system

Sincronizado desde las fuentes del proyecto. Sólo se registran valores que existen en el código;
lo que no está declarado se marca como valor por defecto de Tailwind.

Sources: `tailwind.config.js`, `index.css`.

## Color

Todas las entradas vienen de `tailwind.config.js` → `theme.extend.colors`.

| Token | Valor | Uso |
| --- | --- | --- |
| `primary` | `#F2E3C6` | Acento dorado principal, texto sobre verde oscuro |
| `gold` | `#F2E3C6` | Alias de `primary` (botones, filetes, detalles) |
| `gold-light` | `#FFF8E7` | Extremo claro del degradado dorado, brillos |
| `ivory` | `#FAF8F2` | Fondo claro de secciones |
| `gray-accent` | `#4A554C` | Texto secundario sobre claro |
| `background-light` | `#FAF8F2` | Fondo de página en modo claro |
| `background-dark` | `#4F6352` | Fondo de página en modo oscuro (`html.dark`, `body` en `index.css`) |
| `card-dark` | `#3B4A3D` | Superficie de tarjetas y paneles oscuros |
| `darkest` | `#29332A` | Verde más profundo: pie de página, overlays |
| `olive` | `#4A554C` | Verde oliva de apoyo |
| `olive-dark` | `#29332A` | Alias de `darkest` |
| `cream` | `#FFF8E7` | Alias de `gold-light` |

## Tipografía

| Token | Valor | Uso |
| --- | --- | --- |
| `font-display` | `["Spline Sans", "sans-serif"]` | Títulos y cuerpo de la landing |
| `font-serif` | `["Playfair Display", "serif"]` | Titulares editoriales, citas |
| `font-body` | `["Spline Sans", "sans-serif"]` | Alias de `font-display` |

Familias cargadas en `index.css`: Spline Sans (300–700), Playfair Display (400/600/700 + itálica 400),
Noto Sans (400/500/700) y Material Symbols Outlined. En artboards sin red se sustituyen por
pilas del sistema con el mismo carácter (serif para Playfair, sans del sistema para Spline Sans).

## Radio

De `tailwind.config.js` → `theme.extend.borderRadius`.

| Token | Valor |
| --- | --- |
| `rounded-lg` | `2rem` |
| `rounded-xl` | `3rem` |
| `rounded-full` | `9999px` |

## Espaciado, sombras y movimiento

`tailwind.config.js` no redefine `spacing` ni `boxShadow`: se usan los valores por defecto de Tailwind.
Animaciones declaradas: `fade-in` (1s), `fade-in-up` (1s), `float` (6s, bucle).

## Reglas de componente

- Superficies: secciones oscuras con `background-dark`/`card-dark` y filetes `gold`; secciones claras con `ivory`/`background-light` y texto `gray-accent`.
- Acento: `text-gold-gradient` (degradado `#F2E3C6 → #FFF8E7 → #F2E3C6` con `background-clip: text`) para palabras clave de titulares.
- Botones: alto contraste, `rounded-full`, fondo `gold` con texto `darkest` (acción primaria) o borde `gold` sobre transparente (secundaria).
- Tarjetas: superficie oscura elevada, radio grande (`rounded-lg`/`rounded-xl`), borde suave blanco al 5–10 %.
- Fotografía: la app real usa imágenes del bucket de Appwrite y el hero `hero-bg` con overlay verde al 40–95 %; los artboards de diseño no pueden referenciar URLs remotas y usan degradados/SVG en su lugar.
