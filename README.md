# GameCritic

Web tipo Letterboxd para videojuegos: puntúa, reseña, guarda tus pendientes y sigue a otros jugadores.

## Stack

- **Next.js 15** (App Router, TypeScript): páginas y API en el mismo proyecto.
- **Prisma 6** como ORM. **SQLite** en desarrollo (no hay que instalar nada); para producción se cambia el `provider` a `postgresql` en `prisma/schema.prisma` y se ajusta `DATABASE_URL`.
- **bcryptjs** para hashear contraseñas y sesiones guardadas en base de datos con cookie `httpOnly`.
- **zod** para validar lo que llega a la API. **vitest** para tests.

## Arrancar en local

```bash
npm install
cp .env.example .env
npx prisma migrate dev   # crea la base de datos y carga los datos de ejemplo
npm run dev              # http://localhost:3000
```

Los usuarios de ejemplo (`ana_gamer`, `dani_rpg`, `lucia`, `pablo_speed`) tienen la contraseña `password123`. Para volver a dejar los datos de ejemplo como al principio: `npm run db:seed`.

Otros comandos: `npm test`, `npm run lint` (comprobación de tipos), `npm run db:studio` (ver la base de datos).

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

## Pendiente para más adelante

- Guardar las fotos de perfil en un almacenamiento externo (S3, Cloudinary…) en vez de en disco.
- Panel para añadir juegos (ahora se cargan con el seed) o importar desde una API como IGDB/RAWG.
- Feed de actividad de la gente a la que sigues, comentarios en reseñas, listas personalizadas.
