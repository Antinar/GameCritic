# GameCritic

Web tipo Letterboxd para videojuegos: puntúa, reseña, guarda tus pendientes y sigue a otros jugadores.

## Stack

- **Next.js 15** (App Router, TypeScript): páginas, API y panel de administración en el mismo proyecto.
- **PostgreSQL 16** con **Prisma 6** como ORM.
- **bcryptjs** para hashear contraseñas y sesiones guardadas en base de datos con cookie `httpOnly`.
- **zod** para validar lo que llega a la API. **vitest** para tests.

## Arrancar en local

### 1. Base de datos PostgreSQL (solo la primera vez)

En Ubuntu/Debian:

```bash
sudo apt install postgresql
sudo -u postgres psql -c "CREATE USER gamecritic WITH PASSWORD 'gamecritic' CREATEDB;"
sudo -u postgres createdb -O gamecritic gamecritic
```

O, si tienes Docker: `docker compose up -d`.

### 2. La app

```bash
npm install
cp .env.example .env
npx prisma migrate dev   # crea las tablas y carga los datos de ejemplo
npm run dev              # http://localhost:3000
```

Usuarios de ejemplo: `ana_gamer`, `dani_rpg`, `lucia` y `pablo_speed`, con contraseña `password123`. Administrador: `admin` / `admin1234`.

Otros comandos: `npm test`, `npm run lint` (comprobación de tipos), `npm run db:studio` (ver la base de datos), `npm run db:seed` (volver a los datos de ejemplo).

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
