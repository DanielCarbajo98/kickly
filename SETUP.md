# Poner en marcha Kickly (Fase B)

Sigue los pasos en orden. Cada uno te da una o varias **claves** que al final pegas en Vercel. Nunca pegues claves en el código ni en el chat.

## 1. Supabase (cuentas de usuario y base de datos)

1. Entra en https://supabase.com, crea una cuenta y un proyecto nuevo llamado `kickly`. Región: **Frankfurt (eu-central-1)**. Guarda la contraseña de la base de datos.
2. Menú **SQL Editor → New query**. Pega todo el contenido de `supabase/schema.sql` y pulsa **Run**.
3. Menú **Authentication → URL Configuration**:
   - Site URL: `https://kickly.app`
   - Redirect URLs: añade `https://kickly.app/app` y la dirección de vista previa de Vercel terminada en `/app` (por ejemplo `https://kickly-git-kickly-reventa-TU-USUARIO.vercel.app/app`, la ves en Vercel → Deployments) para probar antes de publicar.
4. Menú **Authentication → Emails**: traduce al español la plantilla "Magic Link" si quieres (asunto: "Tu enlace para entrar en Kickly").
5. Menú **Project Settings → API**. Apunta:
   - `Project URL` → será **SUPABASE_URL**
   - `anon public` → será **SUPABASE_ANON_KEY**
   - `service_role` → será **SUPABASE_SERVICE_ROLE_KEY** (secreta: no la compartas nunca)

> El plan gratuito de Supabase envía pocos emails por hora. Antes de lanzar en serio, conecta un servicio de email propio en **Authentication → Emails → SMTP** (por ejemplo, Resend, que tiene plan gratuito).

## 2. Anthropic (la IA que escribe los anuncios)

1. Entra en https://console.anthropic.com, crea una cuenta y añade saldo.
2. **Settings → Limits**: pon un límite de gasto mensual (por ejemplo, 20 €) para no llevarte sustos.
3. **API Keys → Create Key**. Apunta la clave → será **ANTHROPIC_API_KEY**.
4. Opcional: **ANTHROPIC_MODEL**. Por defecto se usa `claude-sonnet-5-5`. Si quieres gastar menos, pon `claude-haiku-5-5`.

## 3. Stripe (cobros)

Hazlo primero en **modo de prueba** (interruptor "Test mode" arriba a la derecha). Cuando todo funcione, repite los pasos en modo real.

1. Crea una cuenta en https://stripe.com y completa tus datos de autónomo.
2. **Catálogo de productos → Añadir producto**:
   - **Kickly Pro**: precio recurrente de 9,99 € al mes, y otro precio recurrente de 99,90 € al año.
   - **Kickly Reseller**: 24,99 € al mes y 249,90 € al año.
   Copia el ID de cada precio (empieza por `price_`):
   - **STRIPE_PRICE_PRO_MONTHLY**, **STRIPE_PRICE_PRO_YEARLY**
   - **STRIPE_PRICE_RESELLER_MONTHLY**, **STRIPE_PRICE_RESELLER_YEARLY**
3. **Desarrolladores → Claves de API**: copia la clave secreta (`sk_...`) → **STRIPE_SECRET_KEY**.
4. **Desarrolladores → Webhooks → Añadir destino**:
   - URL: `https://kickly.app/api/stripe-webhook`
   - Eventos: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copia el secreto de firma (`whsec_...`) → **STRIPE_WEBHOOK_SECRET**.
5. **Configuración → Facturación → Portal de clientes**: actívalo y permite cancelar y cambiar de plan entre Pro y Reseller.

## 4. Vercel (pegar las claves)

1. Entra en https://vercel.com → proyecto **kickly** → **Settings → Environment Variables**.
2. Añade cada variable para **Production** y **Preview**:

| Variable | De dónde sale |
| --- | --- |
| SUPABASE_URL | Paso 1 |
| SUPABASE_ANON_KEY | Paso 1 |
| SUPABASE_SERVICE_ROLE_KEY | Paso 1 |
| ANTHROPIC_API_KEY | Paso 2 |
| STRIPE_SECRET_KEY | Paso 3 |
| STRIPE_WEBHOOK_SECRET | Paso 3 |
| STRIPE_PRICE_PRO_MONTHLY | Paso 3 |
| STRIPE_PRICE_PRO_YEARLY | Paso 3 |
| STRIPE_PRICE_RESELLER_MONTHLY | Paso 3 |
| STRIPE_PRICE_RESELLER_YEARLY | Paso 3 |
| SITE_URL | `https://kickly.app` |

3. **Deployments → (el último) → Redeploy** para que coja las claves.

## 5. Códigos de Zero Club (Pro de por vida)

En Supabase → **SQL Editor**, ejecuta esto para crear 50 códigos:

```sql
insert into public.club_codes (code)
select 'ZERO-' || lpad(g::text, 3, '0') || '-' || upper(substr(md5(random()::text), 1, 4))
from generate_series(1, 50) g;

select code from public.club_codes where used_by is null order by code;
```

Copia la lista y entrega un código a cada miembro (por ejemplo, en el mensaje de bienvenida de Whop). Cada código solo funciona una vez. El miembro lo canjea en `kickly.app/app`, en la sección "Tu plan".

## 6. Prueba completa (en modo de prueba de Stripe)

1. Abre `https://kickly.app/app`, entra con tu email y pulsa el enlace que te llega.
2. Sube una foto, rellena el artículo y genera un anuncio. Debe funcionar una vez.
3. Intenta generar otro: te pedirá un plan.
4. Elige Pro y paga con la tarjeta de prueba `4242 4242 4242 4242` (cualquier fecha futura y cualquier CVC).
5. Vuelve a la app: en unos segundos tu plan debe salir como Pro.
6. Canjea un código de Zero Club con otra cuenta y comprueba que pasa a "Pro · de por vida".

Cuando todo vaya bien, cambia Stripe a modo real (paso 3 con las claves reales) y actualiza las variables en Vercel.

## 7. Google

1. https://search.google.com/search-console → añade `kickly.app`.
2. **Sitemaps** → envía `https://kickly.app/sitemap.xml`.
3. En **Retirada de URLs**, no hace falta hacer nada con las páginas antiguas: redirigen solas a la nueva portada.
