# Más que Polleras — Tradición Panamá

Sitio de alquiler de polleras panameñas, atavío, maquillaje y presentaciones folklóricas.
SPA con Vite + React 19 + TypeScript + Tailwind, backend Appwrite, servida como estáticos por Caddy en Docker.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # genera dist/
npm run preview  # sirve dist/ localmente
```

## Variables de entorno

Ningún secreto se versiona ni se inyecta en el bundle: todo lo que entra al build termina público en `/assets/*.js`.
La API key de Gemini vive sólo en el servidor.

| Variable | Dónde | Para qué |
| --- | --- | --- |
| `VITE_AI_PROXY_URL` | build del frontend | URL del proxy propio que habla con Gemini. Sin ella, la generación de imágenes se muestra como no disponible (no rompe la página). |

`.env` está ignorado por git y por Docker; `.env.example` es la plantilla.

El proxy recibe `POST { prompt }` y responde `{ image: "data:image/png;base64,..." }`
(ver `services/geminiService.ts`). Es la única pieza que conoce `GEMINI_API_KEY`.

## Administración

Entrar a `/admin` sólo da acceso de edición y al CRM si la cuenta de Appwrite tiene el
**label `admin`**. Ese label se asigna únicamente desde el servidor: las preferencias de
cuenta las escribe el propio usuario, así que no autorizan nada. Una cuenta común puede
iniciar sesión pero no edita nada (ver `services/appwriteClient.ts` → `isAdmin`).

La autorización real debe estar además en los permisos de las collections de Appwrite:

- `leads`: lectura/update/delete sólo `label:admin`. **Nunca** `users` ni `any` en lectura.
- `services`, `site_content`, `app_settings`: escritura sólo `label:admin`.
- `leads` create público (es el formulario de contacto) con límite de tasa en Appwrite.

Agregar el label: Appwrite Console → Auth → Users → usuario → Labels → `admin`.

## Deploy

| Entorno | Rama | Servicio Easypanel | URL |
| --- | --- | --- | --- |
| Producción | `main` | `varios/mas_que_polleras` | https://masquepolleras.com |
| Preproducción | `preprod` | `preprod/mas_que_polleras_preprod` | dominio `*.easypanel.host` |

Ambos usan el `Dockerfile` (build de Vite → estáticos en Caddy con fallback SPA).
Empujar a la rama del entorno dispara su deploy; `main` va a producción, así que todo cambio se prueba en `preprod` primero.

## Seguridad

`Caddyfile` aplica CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`,
`Permissions-Policy`, COOP/CORP y HSTS. Si se agrega un dominio externo (fuentes, imágenes,
API), hay que sumarlo a la CSP en lugar de relajarla.

Pendientes conocidos: la numeración de cotizaciones se incrementa desde el navegador
(`components/QuoteModal.tsx`), y el historial de git todavía contiene los PDFs y bundles
que se dejaron de versionar.
