# Kickly — anuncios de segunda mano en 1 minuto

Web pública de Kickly (https://kickly.app), desplegada en Vercel desde `main`.

- `scripts/build.mjs`: genera todas las páginas (inicio, plataformas, guía, legales, sitemap y robots). Tras editarlo: `node scripts/build.mjs`.
- `assets/k.css`: estilos.
- `vercel.json`: URLs limpias y redirecciones 301 de la antigua web de deportes.
- `sw.js`: desinstala el antiguo service worker de notificaciones (Monetag) de los navegadores. No borrar hasta pasados unos meses.

Pendiente (Fase B): app con registro (Supabase), pagos (Stripe) e IA (API de Anthropic).
