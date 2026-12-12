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

L7 — Permisos de Appwrite: estado real leído con la API (project `6ab8ce90001e6bf86e8a`, base `polleras`) antes de tocar nada:

| Collection | Permisos previos | Riesgo real |
| --- | --- | --- |
| `leads` | `create("any")`, `read/update/delete("users")` | **cualquier cuenta registrada leía toda la PII de clientas** |
| `services`, `site_content`, `gallery`, `products` | `read("any")`, `create/update/delete("users")` | cualquier cuenta registrada podía editar el contenido público |
| `app_settings` | `read/update("users")` | el contador de cotizaciones, escribible por cualquier cuenta |
| `products` | (no usado por el código: `Catalog.tsx` cambió a otra collection) | colección muerta |

L8 — Corrección de un hallazgo propio: en la primera pasada (L7 original) interpreté un `POST` anónimo con `HTTP 400` como "pasó autorización y falló validación", y de ahí concluí que cualquiera con `curl` podía insertar documentos. **Era falso.** Appwrite 1.8 valida la forma del payload antes de autorizar (`document_missing_data`), así que un 400 no dice nada sobre permisos. Verificado con sesión real: un usuario sin label `admin` recibe `401 user_unauthorized` al crear contenido, y el 400 aparecía igual con payload válido por faltar el envoltorio `data`. La única exposición anónima real era de lectura, y sólo para cuentas registradas.

L9 — Medidas aplicadas el 2026-12-11 con la API de Appwrite (autorizadas por el usuario), en este orden para no dejar a nadie sin edición: (1) label `admin` a las dos cuentas existentes (`fcsiglo21@gmail.com`, `saidy25@masquepolleras.com`); (2) permisos de las seis collections. Estado final verificado por la API:

| Collection | Permisos |
| --- | --- |
| `services`, `site_content`, `gallery`, `products` | `read("any")` + `create/update/delete("label:admin")` |
| `leads` | `create("any")` + `read/update/delete("label:admin")` |
| `app_settings` | `read/create/update/delete("label:admin")` |

Verificación end to end con una cuenta de prueba (creada y borrada por la API): sesión sin label `admin` → `GET leads` 401, `GET app_settings` 401, `GET services` 200 (lectura pública intacta), `CREATE services` 401 `user_unauthorized`. Lectura pública de contenido sigue devolviendo 5 services, 10 site_content, 19 gallery y 13 products. Las dos cuentas de prueba se borraron; el contenido no se tocó.

L10 — Purga de historial ejecutada el 2026-12-12 (autorizada explícitamente por el usuario). Se reescribieron **las cuatro ramas** (`main`, `preprod`, `sb_online`, `v1`), porque el repo tenía dos ramas históricas más y todas contenían los mismos objetos. Rutas eliminadas de todo el historial: `*.zip` (6), `Cotizacion_*.pdf` (4), `supabase_*.sql` (3) y `gallery_rows.sql`. Herramienta: `git filter-repo --invert-paths`. Antes se hizo `git fetch --unshallow` (el clon era shallow: 13 commits) y un bundle de respaldo de 97 MB en el temporal. Después: reescritura de refs, `gc --prune`, y actualización forzada de las cuatro ramas con `--force-with-lease` contra los SHA exactos inspeccionados. Verificación: `git rev-list --objects --all` ya no devuelve ninguna de esas rutas (0 coincidencias), `main` queda en 27 commits con 71 archivos. Los archivos se restauraron en disco (quedan ignorados, no versionados). Efecto colateral: cualquiera con un clon del repo debe re-clonar; los hashes de commit cambiaron.

L11 — Verificación de la purga en el remoto (2026-12-12): las cuatro ramas quedaron en sus SHA nuevos (`main`/`preprod` = `f91528f`, `sb_online` = `96d5272`, `v1` = `b9ca8da`) y `git rev-list --objects --all` sobre el remoto descargado devuelve **0** coincidencias de las rutas purgadas. Producción se redeployó desde el `main` reescrito y sigue sirviendo el mismo bundle (`index-DaeysNXN.js`) con CSP, HSTS y `X-Frame-Options`.

**Límite real de la purga (importante):** un `push --force` saca los commits viejos de las ramas, pero GitHub los conserva como objetos inalcanzables y los sigue sirviendo por SHA exacto. Comprobado: `api.github.com/repos/kike9083/bycandashians/commits/83e0dcc` responde 200 y `raw.githubusercontent.com/kike9083/bycandashians/83e0dcc/Cotizacion_lili_salinas.pdf` responde 200. Es decir: ya no se llega a los PDFs clonando ni navegando, pero quien tenga el SHA viejo puede pedirlos. Para borrarlos de verdad hace falta que GitHub corra su recolección: pedido a GitHub Support (lo hacen ante exposición de datos personales) o, como última opción, borrar y recrear el repositorio. El gc local seguía fallando por archivos bloqueados en Windows; los objetos quedan sólo en el `.git` de esa máquina, inalcanzables.
