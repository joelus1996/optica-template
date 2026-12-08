# Óptica T&T — Web + Panel administrativo

Web comercial de **Óptica T&T** construida con Next.js 15, React 19, TypeScript, Tailwind CSS v4, componentes estilo shadcn/ui y Lucide Icons.

- **Sin base de datos y sin servicios externos.** El contenido se guarda en archivos JSON (`/data`) y las imágenes en `/public/uploads`.
- **Panel `/admin`** protegido con usuario y contraseña para editar textos, cambiar imágenes y gestionar productos, promociones, galería, servicios, equipo, testimonios y SEO.
- Tema claro/oscuro, diseño responsive y SEO (metadatos, Open Graph, `sitemap.xml`, `robots.txt`).
- Listo para desplegar en **Vercel**.

---

## 1. Puesta en marcha (en tu PC)

Requisitos: Node.js 20 o superior.

```bash
npm install
cp .env.example .env.local      # en Windows: copy .env.example .env.local
```

Edita `.env.local`:

| Variable | Descripción |
| --- | --- |
| `ADMIN_USER` | Usuario del panel (por defecto `admin`). |
| `ADMIN_PASSWORD` | Contraseña del panel (mínimo 10 caracteres; usa una larga y única). |
| `SESSION_SECRET` | Clave aleatoria de 32 caracteres o más para firmar la sesión. |
| `NEXT_PUBLIC_SITE_URL` | URL pública de la web (para el sitemap y Open Graph). |

Para generar `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Inicia el servidor y entra al panel:

```bash
npm run dev
# Web:   http://localhost:3000
# Panel: http://localhost:3000/admin
```

## 2. Cómo se publican los cambios

Vercel no permite guardar archivos en el servidor una vez desplegado (su disco es de solo lectura y temporal). Por eso **el panel se usa en tu PC** y los cambios se publican con Git:

1. Ejecuta `npm run dev` y edita el contenido en `http://localhost:3000/admin`.
2. Revisa el resultado en `http://localhost:3000`.
3. Publica:

   ```bash
   git add data public/uploads
   git commit -m "Actualizar contenido"
   git push
   ```

4. Vercel detecta el push y publica la nueva versión en uno o dos minutos.

## 3. Despliegue en Vercel

1. Sube el proyecto a un repositorio de GitHub. `.env.local` **no** se sube, porque está en `.gitignore`.
2. En Vercel elige **Add New → Project**, importa el repositorio y deja la configuración por defecto de Next.js.
3. En **Settings → Environment Variables** añade solo `NEXT_PUBLIC_SITE_URL` con tu dominio, por ejemplo `https://opticatyt.com`.
4. Conecta tu dominio en **Settings → Domains**.

En producción la ruta `/admin` **no existe** (responde 404), así que nadie puede intentar entrar al panel desde Internet.

### Opcional: panel en línea (VPS)

Si algún día despliegas en un servidor con disco persistente (un VPS con `npm run build && npm start`), puedes activar el panel en producción con `ADMIN_ENABLED=true`, además de `ADMIN_USER`, `ADMIN_PASSWORD` y `SESSION_SECRET`. Úsalo siempre con HTTPS. **No lo actives en Vercel**: los cambios se perderían.

## 4. Opiniones de Google

Las opiniones de Google se copian a mano; no hay conexión automática con Google.

1. **Panel → Textos y datos → Opiniones de Google**: escribe la calificación, el número de opiniones y el enlace de tu ficha. Esto muestra el distintivo de Google y los botones «Ver en Google» y «Escribir opinión».
2. **Panel → Testimonios → Nuevo**: copia el nombre, las estrellas y el texto de cada opinión, y elige el origen «Opinión de Google».
3. Cuando cambien en Google, actualiza la calificación y el número de opiniones.

## 5. Seguridad

- En producción el panel está desactivado por defecto: `/admin` devuelve 404 y aparece bloqueado en `robots.txt`.
- La sesión va en una cookie firmada con HMAC-SHA256 (`httpOnly`, `SameSite=Strict`, `Secure` en HTTPS) y caduca a las 8 horas. Cambiar la contraseña o el secreto cierra todas las sesiones.
- El login limita los intentos a 5 cada 15 minutos por IP, compara la contraseña en tiempo constante y añade una espera ante cada fallo.
- Cada acción del servidor (guardar, subir, eliminar) verifica la sesión, aunque se llame directamente sin pasar por la interfaz. Next.js valida además el origen de la petición.
- Todo el contenido se valida con esquemas Zod antes de guardarse: solo se aceptan rutas de imagen `/uploads/...` o URLs `https`, y solo mapas de Google Maps.
- En las subidas se comprueba el tipo real del archivo (JPG, PNG, WebP o GIF), con un máximo de 5 MB y un nombre aleatorio. No se puede sobrescribir ni salir de `/public/uploads`, y las imágenes en uso no se pueden borrar.
- Cada archivo JSON se escribe de forma atómica, primero en un archivo temporal y luego renombrándolo, para que no se corrompa.
- Se envían cabeceras de seguridad: CSP, `X-Frame-Options: DENY`, `nosniff`, HSTS, `Referrer-Policy` y `Permissions-Policy`.
- El formulario de contacto no guarda datos: abre WhatsApp o el correo con el mensaje ya redactado.

## 6. Estructura

```
data/                     Contenido (JSON): settings, seo, slides, services,
                          products, promotions, gallery, team, testimonials
public/uploads/           Imágenes (demo/ incluye las imágenes de ejemplo)
src/
  app/
    (site)/               Web pública
    admin/login/          Inicio de sesión
    admin/(panel)/        Dashboard, hero, productos, promociones, servicios,
                          galería, equipo, testimonios, configuración, SEO, multimedia
    admin/actions.ts      Acciones del servidor (login, guardar, subir, eliminar)
    robots.ts, sitemap.ts
  components/
    site/                 Secciones de la web (header, hero, catálogo, galería…)
    admin/                CMS: CRUD con arrastrar y soltar, subida de imágenes, formularios
    ui/                   Componentes base (botones, diálogos, inputs…)
  lib/
    data.ts               Lectura del contenido
    store.ts              Lectura y escritura segura de JSON
    schemas.ts            Validación (Zod)
    session.ts            Sesión firmada
    image-compress.ts     Compresión a WebP en el navegador
  middleware.ts           Protección de /admin
```

## 7. Scripts

| Comando | Uso |
| --- | --- |
| `npm run dev` | Desarrollo y edición con el panel. |
| `npm run build` | Compila para producción. |
| `npm start` | Sirve la compilación de producción. |
| `npm run typecheck` | Comprueba los tipos de TypeScript. |
