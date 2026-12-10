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
cp .env.example .env     # en Windows (PowerShell): Copy-Item .env.example .env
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

El único dato que hace falta en `.env` es `DATABASE_URL`, y el de `.env.example` ya vale (usuario y contraseña `gamecritic`, puerto 5432). El `.env` no se sube a git.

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

Usuarios de ejemplo: `ana_gamer`, `dani_rpg`, `lucia` y `pablo_speed`, con contraseña `password123`. Administrador: `admin` / `admin1234`.

Otros comandos: `npm test`, `npm run lint` (comprobación de tipos), `npm run db:studio` (ver la base de datos), `npm run db:seed` (volver a los datos de ejemplo).

## Trabajar en equipo

Cada uno tiene su propia base de datos local; lo que se comparte por git es el esquema (`prisma/schema.prisma`), las migraciones (`prisma/migrations/`) y los datos de ejemplo (`prisma/seed.ts`).

- **Al bajar cambios** (`git pull`): ejecuta `npm install` si cambió `package.json` y `npx prisma migrate dev` si hay migraciones nuevas. Así tu base de datos queda igual que la del otro.
- **Si cambias el esquema:** edita `prisma/schema.prisma` y ejecuta `npx prisma migrate dev --name que_has_cambiado`. Sube la carpeta nueva de `prisma/migrations/` junto con el esquema. No uses `npm run db:push` para cambios que vayas a compartir, porque no crea migración.
- **Si algo se lía** con la base de datos local (con `npm run db:local` puedes además borrar la carpeta `.pgdata/` y empezar de cero): `npm run db:reset` la borra, aplica todas las migraciones y vuelve a cargar los datos de ejemplo.
- **Lo que no se comparte:** el `.env`, las imágenes subidas desde la web (`uploads/`) y los datos creados a mano. Lo que queráis tener los dos va en `prisma/seed.ts` (y sus imágenes en `public/covers/` o `public/avatars/`).

## Panel de administración

En `/admin` (aparece el botón **Admin** arriba si tu usuario es administrador):

- **Juegos:** buscar, añadir, editar y borrar. La portada se sube desde el formulario (JPG, PNG o WebP, máx. 5 MB) o se indica con una URL. Las desarrolladoras y publishers se crean solas al escribirlas.
- **Géneros:** añadir, renombrar y borrar.
- **Compañías:** renombrar y borrar las que no tienen juegos.
- **Usuarios:** buscar, hacer o quitar administrador y borrar cuentas (se recalculan las estadísticas de los juegos afectados).

Para hacer administrador a un usuario desde la terminal: `npm run make-admin -- nombre_usuario` (con `--quitar` al final se lo quita).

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
| `User` | nombre, apellidos, fecha de nacimiento (la edad se calcula), usuario, email, hash de la contraseña, foto de perfil, bio |
| `Game` | título, descripción, portada, fecha de salida, desarrolladora, publisher y los **campos autocalculados** |
| `Genre` / `GameGenre` | géneros (un juego puede tener varios) |
| `Company` | desarrolladoras y publishers |
| `UserGame` | la ficha de un usuario con un juego: estado (`BACKLOG` pendiente, `PLAYING`, `COMPLETED`, `ABANDONED`), nota 1–10 (medias estrellas), horas para pasárselo y si tiene el platino |
| `Favorite` | juegos favoritos |
| `Review` / `ReviewLike` | reseñas (una por usuario y juego) y sus likes |
| `Follow` | quién sigue a quién |
| `Session` | sesiones iniciadas |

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
