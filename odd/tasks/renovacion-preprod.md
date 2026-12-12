# Renovación de Más que Polleras con preproducción

Feature: endurecer la seguridad del sitio, habilitar un entorno de preproducción donde probar cambios y entregar 3 direcciones de diseño para renovar la página. Rama de trabajo: `preprod`. Producción sigue en `main` y despliega desde `varios/mas_que_polleras`.

## Specs

S1 — El usuario pide tres opciones de diseño nuevas para renovar la página.
> "quiero que me des 3 opciones de diseño nuevo para renovar la pagina"

S2 — Antes de diseñar, auditar el sitio y mejorar su seguridad.
> "primero auditala y mejora la seguridad de la misma"

S3 — Crear un servicio de preproducción para probar los cambios.
> "crea un servicio en preproduccion para probar los cambios que se hagan"

## Tasks

| ID | Spec | Ruta | Commit |
| --- | --- | --- | --- |
| T1 | S2 | inline | `fix(security)`: secretos fuera del bundle, headers en Caddy, gate de admin real |
| T2 | S2 | inline | `chore(security)`: dejar de publicar PDFs de clientas, bundles y dumps SQL |
| T3 | S3 | inline (Easypanel MCP) | `build(preprod)`: servicio de preproducción desde la rama `preprod` |
| T4 | S1 | inline (gentle-design) | `design`: 3 direcciones en `design/renovacion-2026/` |
| T5 | S1-S3 | inline | verificación de build, headers y URL de preprod |

## Log

L1 — Pedido original del usuario:
> "quiero que me des 3 opciones de diseño nuevo para renovar la pagina, pero primero auditala y mejora la seguridad de la misma, crea un servicio en preproduccion para probar los cambios que se hagan"

L2 — Auditoría de seguridad (explorer `gentle-ai-explore`, read-only) sobre `vite.config.ts:13-16`, `.dockerignore:1-4`, `.gitignore:1-25`, `services/geminiService.ts:7-9,21`, `App.tsx:28,109`, `components/AdminLogin.tsx:23`, `components/CRM.tsx:26-30`, `components/Catalog.tsx:250`, `supabase_*.sql`, `gallery_rows.sql`, `Caddyfile:1-5`, `Cotizacion_*.pdf`, `dist*.zip`, `components/Contact.tsx:50-64`, `components/QuoteModal.tsx:256-264`, `utils/imageUtils.ts:36-45`. Hallazgos clave: la clave de Gemini se inyecta en el bundle en build time; el gate de admin acepta cualquier usuario autenticado; Caddy no envía ningún header de seguridad; PDFs con PII de clientas publicados en repo público; `.env` no está ignorado.

L3 — Infra observada: Easypanel tiene proyectos `varios` (producción: servicio `mas_que_polleras`, repo `kike9083/bycandashians`, ref `main`, Dockerfile, auto-deploy, dominios `masquepolleras.com` y `varios-mas-que-polleras.fjueze.easypanel.host`) y `preprod` (appwrite + grupo-ecotech).

L4 — Diseño entregado: `design/renovacion-2026/` con 3 direcciones (01 artesanía editorial, 02 catálogo visual, 03 experiencia cinemática) y `design/system.md` + `design/system.html` sincronizados desde `tailwind.config.js` e `index.css`. Canvas: `design/renovacion-2026/`.

L5 — Preproducción en servicio: `preprod/mas_que_polleras_preprod` (Easypanel), repo `kike9083/bycandashians`, ref `preprod`, build Dockerfile, dominio `preprod-mas-que-polleras-preprod.fjueze.easypanel.host`. Verificado: 200 OK y headers de seguridad presentes en la respuesta.

L6 — Revisión nativa del commit de seguridad: lineage `review-061adbddfc0a86d2`, tier high, lentes risk/resilience/readability. Aprobada tras una corrección acotada: el gate de admin aceptaba `prefs.role` (auto-servicio, spoofeable) y ahora depende sólo del label `admin` que asigna el servidor. Autoridad quemada; entrega sigue política normal del repo.

L7 — Verificación de permisos de Appwrite contra el servidor real (sin credenciales, sólo peticiones anónimas):

| Collection | Lectura anónima | Escritura anónima |
| --- | --- | --- |
| `leads` | 401 (cerrada) | HTTP 400 en el probe → **creación abierta** (formulario de contacto, sin límite de tasa) |
| `services` | 200 | HTTP 400 en el probe → **creación abierta** |
| `site_content` | 200 | HTTP 400 en el probe → **creación abierta** |
| `gallery` | 200 | HTTP 400 en el probe → **creación abierta** |

Un 400 en el probe significa que la petición pasó la capa de autorización y falló la validación del documento: cualquier persona con `curl` puede insertar documentos en las tres collections de contenido. No se escribió nada (todas fueron rechazadas por validación). Lectura pública de contenido es intencional; escritura no. Corrección pendiente en la consola (o con una API key de Appwrite): `create` sólo para `label:admin`, y en `leads` dejar `create` público con límite de tasa y validación.
