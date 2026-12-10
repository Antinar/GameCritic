# GameCritic

Web tipo Letterboxd para videojuegos: puntúa, reseña, guarda tus pendientes y sigue a otros jugadores.

## Stack

- **Next.js 15** (App Router, TypeScript): páginas, API y panel de administración en el mismo proyecto.
- **PostgreSQL 16** con **Prisma 6** como ORM.
- **bcryptjs** para hashear contraseñas y sesiones guardadas en base de datos con cookie `httpOnly`.
- **zod** para validar lo que llega a la API. **vitest** para tests.

## Arrancar en local

Funciona igual en **Linux** y **Windows**. Solo necesitas **Node.js 22** o superior y **git**: PostgreSQL lo descarga npm, no hace falta instalarlo.

### 1. Instalar Node.js y git (solo la primera vez)

- **Linux (Ubuntu/Debian):** `sudo apt install git` y Node.js 22 desde [nodejs.org](https://nodejs.org) o con [nvm](https://github.com/nvm-sh/nvm).
- **Windows (PowerShell):** `winget install -e --id OpenJS.NodeJS.LTS` y `winget install -e --id Git.Git`. Después cierra y vuelve a abrir PowerShell.

### 2. Descargar el proyecto y preparar la base de datos (solo la primera vez)

```bash
git clone https://github.com/Antinar/GameCritic.git
cd GameCritic
npm install
```

Abre **dos terminales** en la carpeta del proyecto:

```bash
# Terminal 1: arranca PostgreSQL y déjala abierta
npm run db:local
```

```bash
# Terminal 2: crea las tablas y carga los datos de prueba
npx prisma migrate dev
npm run db:seed
```

### 3. Cada día

```bash
npm run db:local   # terminal 1 (Ctrl+C para pararlo)
npm run dev        # terminal 2, abre http://localhost:3000
```

`npm run db:local` es un PostgreSQL 17 de verdad (paquete [embedded-postgres](https://github.com/leinelissen/embedded-postgres)), con los datos guardados en la carpeta `.pgdata/` del proyecto, que no se sube a git. Usa el usuario, la contraseña y el puerto de `DATABASE_URL`. Si ya tienes otro PostgreSQL en el puerto 5432, para ese o cambia el puerto en `.env`.

El `.env` ya viene en el repo (es un proyecto de estudio) y solo tiene `DATABASE_URL` con la contraseña de prueba `gamecritic`, puerto 5432. No hay que tocarlo. `.env.example` es una copia por si lo borras.

### Alternativas: PostgreSQL instalado o Docker

Si prefieres un PostgreSQL normal en lugar de `npm run db:local`, crea el usuario y la base de datos una vez y sigue con `npx prisma migrate dev` y `npm run db:seed`:

- **Linux:**
  ```bash
  sudo apt install postgresql
  sudo -u postgres psql -c "CREATE USER gamecritic WITH PASSWORD 'gamecritic' CREATEDB;"
  sudo -u postgres createdb -O gamecritic gamecritic
  ```
- **Windows:** instálalo con el [instalador oficial](https://www.postgresql.org/download/windows/) (apunta la contraseña de `postgres`) y en PowerShell, cambiando `17` por tu versión:
  ```powershell
  $psql = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
  & $psql -U postgres -c "CREATE USER gamecritic WITH PASSWORD 'gamecritic' CREATEDB;"
  & $psql -U postgres -c "CREATE DATABASE gamecritic OWNER gamecritic;"
  ```
- **Docker (los dos):** `docker compose up -d`.

Usuarios de ejemplo: `ana_gamer` (suscrita a TRUE GAMER), `dani_rpg`, `lucia` y `pablo_speed`, con contraseña `password123`. Administrador: `admin` / `admin1234`.

Si ya tenías la base de datos de antes, al bajar los cambios ejecuta `npm install` y `npx prisma migrate dev` (hay migraciones nuevas para TRUE GAMER y para las analíticas). `npm run db:seed` carga también 30 días de visitas de ejemplo para ver las analíticas.

Otros comandos: `npm test`, `npm run lint` (comprobación de tipos), `npm run db:studio` (ver la base de datos), `npm run db:seed` (volver a los datos de ejemplo).

## Trabajar en equipo

Cada uno tiene su propia base de datos local; lo que se comparte por git es el esquema (`prisma/schema.prisma`), las migraciones (`prisma/migrations/`) y los datos de ejemplo (`prisma/seed.ts`).

- **Al bajar cambios** (`git pull`): ejecuta `npm install` si cambió `package.json` y `npx prisma migrate dev` si hay migraciones nuevas. Así tu base de datos queda igual que la del otro.
- **Si cambias el esquema:** edita `prisma/schema.prisma` y ejecuta `npx prisma migrate dev --name que_has_cambiado`. Sube la carpeta nueva de `prisma/migrations/` junto con el esquema. No uses `npm run db:push` para cambios que vayas a compartir, porque no crea migración.
- **Si algo se lía** con la base de datos local (con `npm run db:local` puedes además borrar la carpeta `.pgdata/` y empezar de cero): `npm run db:reset` la borra, aplica todas las migraciones y vuelve a cargar los datos de ejemplo.
- **Lo que no se comparte:** los datos creados a mano en la base de datos de cada uno. Lo que queráis tener los dos va en `prisma/seed.ts` (y sus imágenes en `public/covers/` o `public/avatars/`).

## Suscripción TRUE GAMER

Suscripción mensual (2,99 € por defecto) en `/true-gamer` (botón **TRUE GAMER** arriba). Quien está suscrito:

- sale **primero en las reseñas** de cada juego (y antes en la búsqueda de usuarios),
- tiene el **nombre en dorado** con el subtítulo **TRUE GAMER** en reseñas, perfil, búsqueda y barra de arriba.

Desde la misma página se cancela. Hay dos modos de pago:

### Sin Stripe (por defecto): pago simulado

Si `STRIPE_SECRET_KEY` no está en `.env`, el botón lleva a una pasarela simulada dentro de la app. No se cobra nada:

- `4242 4242 4242 4242`, cualquier fecha futura (`12/30`) y cualquier CVC: pago aceptado.
- `4000 0000 0000 0002`: tarjeta rechazada.

Cancelar quita la suscripción al momento.

### Con Stripe en modo test

1. Crea una cuenta en [stripe.com](https://dashboard.stripe.com/register) (no hace falta activarla) y, con el interruptor **Modo de prueba** activado, copia la clave secreta `sk_test_...` de *Desarrolladores → Claves de API*.
2. Añádela a `.env` (**solo claves de test; nunca subas claves reales al repo**):
   ```bash
   STRIPE_SECRET_KEY="sk_test_..."
   ```
3. Para recibir renovaciones y cancelaciones en local, instala la [CLI de Stripe](https://docs.stripe.com/stripe-cli) y en otra terminal:
   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   Copia el `whsec_...` que muestra a `STRIPE_WEBHOOK_SECRET` en `.env` y reinicia `npm run dev`.
4. Suscríbete en `/true-gamer`: te lleva a Stripe Checkout. Paga con `4242 4242 4242 4242`, fecha futura, cualquier CVC y código postal. Al volver ya eres TRUE GAMER (se confirma al volver aunque el webhook no esté escuchando).

Al cancelar con Stripe, la suscripción sigue activa hasta el final del mes pagado (se puede deshacer con **Seguir suscrito**). Las pruebas se ven en el panel de Stripe, en *Clientes* y *Suscripciones*.

Variables opcionales: `STRIPE_PRICE_ID` (usar un precio creado en el panel de Stripe en lugar del de la app), `TRUE_GAMER_PRICE_CENTS` (precio en céntimos, por defecto `299`) y `APP_URL` (URL pública a la que vuelve Stripe; si no, se deduce de la petición).

En producción, crea el webhook en el panel de Stripe apuntando a `https://tu-dominio/api/stripe/webhook` con los eventos `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated` y `customer.subscription.deleted`.

## Panel de administración

En `/admin` (aparece el botón **Admin** arriba si tu usuario es administrador):

- **Juegos:** buscar, añadir, editar y borrar. La portada se sube desde el formulario (JPG, PNG o WebP, máx. 5 MB) o se indica con una URL. Las desarrolladoras y publishers se crean solas al escribirlas.
- **Géneros:** añadir, renombrar y borrar.
- **Compañías:** renombrar y borrar las que no tienen juegos.
- **Usuarios:** buscar, hacer o quitar administrador, regalar o quitar TRUE GAMER (filtro *Solo TRUE GAMER*) y borrar cuentas (se recalculan las estadísticas de los juegos afectados). Quitar TRUE GAMER aquí a alguien que paga con Stripe no cancela su cobro: eso lo hace él desde `/true-gamer` o tú desde el panel de Stripe.
- **Resumen:** incluye cuántos usuarios son TRUE GAMER y las páginas vistas de los últimos 7 días.
- **Analíticas:** ver la sección siguiente.

Para hacer administrador a un usuario desde la terminal: `npm run make-admin -- nombre_usuario` (con `--quitar` al final se lo quita).

## Analíticas y cookies

Analíticas propias, guardadas en nuestra base de datos (tabla `PageView`), sin Google Analytics ni ninguna cuenta externa:

- **Aviso de cookies** abajo en la primera visita, con *Aceptar*, *Rechazar* y *Configurar* (rechazar es igual de fácil que aceptar, como pide la AEPD). Hasta que no se acepta no se crea la cookie de analítica ni se guarda nada. La elección se cambia cuando se quiera desde **Configurar cookies** en el pie de página; si se retira el consentimiento, se borran las visitas de ese navegador.
- **Qué se guarda de cada página vista:** un id aleatorio de navegador (cookie `gc_vid`, 13 meses), la ruta, lo buscado en `/search`, el dominio de la web de procedencia, tipo de dispositivo, navegador, sistema operativo, idioma y el usuario si tiene la sesión iniciada. **No** se guarda la IP ni el user agent completo. No se cuentan bots, `/admin` ni `/api`.
- **Panel:** `/admin/analytics` con páginas vistas, visitantes únicos, visitas, páginas por visita, gráfica por día y lo más visto (páginas, búsquedas, webs de procedencia, dispositivo, navegador, sistema e idioma) en 7 días, 30 días, 90 días o 1 año.
- **Caducidad:** las visitas de más de 13 meses se borran solas al abrir el panel de analíticas.

Código: `src/lib/consent.ts` (cookies y consentimiento), `src/lib/analytics.ts` (qué se guarda), `src/components/CookieConsent.tsx` (aviso y contador), `src/app/api/analytics/route.ts` y `src/app/admin/analytics/page.tsx`.

## Información y textos legales

En `/info` (enlaces en el pie de página): **Sobre nosotros**, **Preguntas frecuentes**, **Política de privacidad**, **Política de cookies** y **Aviso legal y condiciones de uso**, escritos para cumplir el RGPD, la LOPDGDD y la LSSI. El registro exige tener al menos 14 años y enlaza a las condiciones y la política de privacidad.

**Antes de publicar la web de verdad**, pon el nombre del responsable, NIF, dirección y email de contacto reales en `src/lib/site.ts` (ahora tiene datos de ejemplo) y revisa los textos con alguien que sepa de protección de datos.

## Añadir juegos, portadas y usuarios de prueba

Todo sale de `prisma/seed.ts`:

- **Juegos:** añade una línea a `GAMES`. Los géneros tienen que estar en `GENRES`; desarrolladoras y publishers se crean solos.
- **Portadas:** pon `cover: "/covers/nombre.jpg"` en el juego y guarda la imagen en `public/covers/`, o usa una URL `https://...`. Sin portada se dibuja una con el título.
- **Usuarios:** añade una línea a `USERS` (email `usuario@example.com` y contraseña `password123`). Foto opcional con `avatarUrl: "/avatars/nombre.jpg"` e imagen en `public/avatars/`.

Después ejecuta `npm run db:seed`. **Ojo:** borra la base de datos y la vuelve a llenar, así que se pierde lo creado desde la web. Las fichas, notas, reseñas, favoritos y seguidores de prueba se generan al azar.

Para un cambio puntual sin tocar el seed: `npm run db:studio` abre la base de datos en el navegador.

## Modelo de datos

| Tabla | Qué guarda |
|---|---|
| `User` | nombre, apellidos, fecha de nacimiento (la edad se calcula), usuario, email, hash de la contraseña, foto de perfil, bio y suscripción TRUE GAMER (`trueGamer`, desde cuándo, fecha de fin si está cancelada e ids de cliente y suscripción de Stripe) |
| `Game` | título, descripción, portada, fecha de salida, desarrolladora, publisher y los **campos autocalculados** |
| `Genre` / `GameGenre` | géneros (un juego puede tener varios) |
| `Company` | desarrolladoras y publishers |
| `UserGame` | la ficha de un usuario con un juego: estado (`BACKLOG` pendiente, `PLAYING`, `COMPLETED`, `ABANDONED`), nota 1–10 (medias estrellas), horas para pasárselo y si tiene el platino |
| `Favorite` | juegos favoritos |
| `Review` / `ReviewLike` | reseñas (una por usuario y juego) y sus likes |
| `Follow` | quién sigue a quién |
| `Session` | sesiones iniciadas |
| `PageView` | páginas vistas por quienes aceptan las cookies de analítica (ver *Analíticas y cookies*) |

### Campos autocalculados del juego

Se recalculan cada vez que un usuario cambia su ficha (`src/lib/game-stats.ts`) y se guardan en la tabla `Game` para poder ordenar y filtrar rápido:

- `ratingAvg`, `ratingCount`: nota media y número de votos.
- `avgCompletionHours`: media de horas de quienes lo han terminado.
- `playerCount`: usuarios que lo han empezado (los que solo lo tienen pendiente no cuentan).
- `completionRate`, `abandonRate`, `platinumRate`: % de jugadores que lo terminan, lo abandonan o tienen el platino.
- `favoriteCount`, `backlogCount`.

## API

| Método y ruta | Descripción |
|---|---|
| `POST /api/auth/register` | registro (inicia sesión) |
| `POST /api/auth/login` | login con usuario o email |
| `POST /api/auth/logout` · `GET /api/auth/me` | cerrar sesión · usuario actual |
| `GET /api/games?q=&genre=&sort=popular\|rating\|recent\|title&page=` | buscar juegos (título, desarrolladora o publisher) |
| `GET /api/games/:slug` | ficha del juego con estadísticas |
| `PUT / DELETE /api/games/:slug/library` | estado, nota, horas y platino del usuario (`{"status":"BACKLOG"}` = añadir a pendientes) |
| `POST / DELETE /api/games/:slug/favorite` | marcar / desmarcar favorito |
| `GET / PUT / DELETE /api/games/:slug/reviews` | ver, escribir/editar o borrar la reseña |
| `POST / DELETE /api/reviews/:id/like` | like a una reseña |
| `GET /api/users?q=` · `GET /api/users/:username` | buscar usuarios · perfil (favoritos, pendientes, jugados, reseñas) |
| `POST / DELETE /api/users/:username/follow` | seguir / dejar de seguir |
| `PATCH /api/me` · `POST /api/me/avatar` | editar perfil · subir foto (JPG/PNG/WebP, máx. 2 MB) |
| `POST / DELETE /api/analytics` | registrar una página vista (solo con consentimiento) · borrar las visitas de este navegador al retirar el consentimiento |
| `POST /api/stripe/webhook` | avisos de Stripe (pagos, renovaciones, cancelaciones); comprueba la firma con `STRIPE_WEBHOOK_SECRET` |

## Preparado para crecer

- **PostgreSQL** con índices para cada consulta frecuente: perfiles, reseñas por juego (recientes y populares), seguidores, ordenaciones del catálogo.
- **Búsqueda** de juegos y usuarios con índices trigram (`pg_trgm`): buscar "eld" encuentra "Elden Ring" sin recorrer la tabla entera.
- **Estadísticas de los juegos** calculadas dentro de PostgreSQL con una sola consulta agregada, y guardadas en la tabla `Game` para que mostrar un juego no cueste nada.
- **Contadores desnormalizados** (likes por reseña, favoritos por juego) y **paginación** en todos los listados.
- **Imágenes** detrás de `src/lib/storage.ts`: hoy en disco, mañana en S3/R2/Cloudinary cambiando solo ese fichero.

Cuando haya mucho tráfico, los siguientes pasos serían: un pooler de conexiones (PgBouncer) delante de PostgreSQL, guardar las imágenes en almacenamiento de objetos con CDN, caché (Redis) para las páginas más vistas y mover el recálculo de estadísticas a una cola de trabajos.

## Pendiente para más adelante

- Importar juegos desde una API como IGDB/RAWG.
- Feed de actividad de la gente a la que sigues, comentarios en reseñas, listas personalizadas.
