// Datos de ejemplo para desarrollo: `npm run db:seed`
// Todos los usuarios de ejemplo tienen la contraseña "password123".
import { existsSync } from "node:fs";
import path from "node:path";
import { PrismaClient, type PlayStatus, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { recalculateGameStats } from "../src/lib/game-stats";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

/** Las rutas /covers/... y /avatars/... solo se usan si la imagen existe en public/. */
function imageUrl(url: string | undefined, label: string) {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  if (!existsSync(path.join(process.cwd(), "public", url))) {
    console.warn(`  Aviso: no encuentro public${url} (${label}); se queda sin imagen.`);
    return null;
  }
  return encodeURI(url); // por si el nombre tiene espacios
}

const GENRES = ["Acción", "Aventura", "RPG", "Plataformas", "Estrategia", "Shooter", "Indie", "Mundo abierto", "Soulslike", "Roguelike"];

// Para añadir un juego, copia una línea y cambia los datos.
// `cover` (opcional) es la portada: una URL https://... o una imagen guardada en
// public/covers/ (por ejemplo "/covers/hades.jpg"). Los géneros tienen que estar en GENRES.
const GAMES: { title: string; year: number; dev: string; pub: string; genres: string[]; description: string; cover?: string }[] = [
  { title: "Elden Ring", year: 2022, dev: "FromSoftware", pub: "Bandai Namco", genres: ["RPG", "Mundo abierto", "Soulslike"], cover: "/covers/elden_ring.jpeg", description: "Un RPG de acción en un mundo abierto enorme, con combates exigentes y mucha libertad para explorar." },
  { title: "Hollow Knight", year: 2017, dev: "Team Cherry", pub: "Team Cherry", genres: ["Plataformas", "Indie", "Aventura"], cover: "/covers/hollow knight.jpeg", description: "Metroidvania dibujado a mano en un reino de insectos en ruinas." },
  { title: "Hades", year: 2020, dev: "Supergiant Games", pub: "Supergiant Games", genres: ["Roguelike", "Acción", "Indie"], cover: "/covers/hades.jpg", description: "Roguelike de acción: escapa del inframundo una y otra vez mientras conoces a sus dioses." },
  { title: "The Witcher 3: Wild Hunt", year: 2015, dev: "CD Projekt Red", pub: "CD Projekt", genres: ["RPG", "Mundo abierto"], cover: "/covers/witcher 3.jpg", description: "Geralt de Rivia busca a su hija adoptiva en un continente en guerra." },
  { title: "Celeste", year: 2018, dev: "Maddy Makes Games", pub: "Maddy Makes Games", genres: ["Plataformas", "Indie"], cover: "/covers/celeste.jpeg", description: "Plataformas de precisión sobre escalar una montaña y lidiar con la ansiedad." },
  { title: "Baldur's Gate 3", year: 2023, dev: "Larian Studios", pub: "Larian Studios", genres: ["RPG", "Estrategia"], cover: "/covers/baldurs gate3.jpg", description: "RPG por turnos basado en Dragones y Mazmorras, con decisiones que cambian la historia." },
  { title: "Sekiro: Shadows Die Twice", year: 2019, dev: "FromSoftware", pub: "Activision", genres: ["Acción", "Soulslike"], cover: "/covers/sekiro.jpeg", description: "Un shinobi en el Japón feudal, con un sistema de combate basado en desviar golpes." },
  { title: "Stardew Valley", year: 2016, dev: "ConcernedApe", pub: "ConcernedApe", genres: ["Indie"], cover: "/covers/stardew valley.jpeg", description: "Hereda una granja, cultiva, pesca y hazte parte del pueblo." },
  { title: "Doom Eternal", year: 2020, dev: "id Software", pub: "Bethesda Softworks", genres: ["Shooter", "Acción"], cover: "/covers/doom eternal.jpeg", description: "Shooter frenético en primera persona contra hordas demoníacas." },
  { title: "Civilization VI", year: 2016, dev: "Firaxis Games", pub: "2K", genres: ["Estrategia"], cover: "/covers/CivilizationVI.jpeg", description: "Construye un imperio que resista el paso del tiempo, turno a turno." },
];

// Para añadir un usuario de prueba, copia una línea. El email se genera solo
// (usuario@example.com) y todos tienen la contraseña "password123".
// Cada usuario recibe al azar estados, notas, reseñas, favoritos y seguidores.
// `avatarUrl` (opcional) es la foto de perfil: URL https://... o imagen en public/avatars/.
// `trueGamer: true` le da la suscripción TRUE GAMER (sin pago, como si la regalara un admin).
const USERS: { username: string; firstName: string; lastName: string; birthDate: string; avatarUrl?: string; trueGamer?: boolean }[] = [
  { username: "ana_gamer", firstName: "Ana", lastName: "García López", birthDate: "1995-04-12", trueGamer: true },
  { username: "dani_rpg", firstName: "Daniel", lastName: "Martín Ruiz", birthDate: "1990-09-30" },
  { username: "lucia", firstName: "Lucía", lastName: "Fernández", birthDate: "2001-01-20" },
  { username: "pablo_speed", firstName: "Pablo", lastName: "Sánchez", birthDate: "1998-07-05" },
];

// Generador pseudoaleatorio determinista para que el seed salga siempre igual.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)];

async function main() {
  // Comprobamos los datos antes de borrar nada.
  for (const g of GAMES) {
    for (const name of g.genres) {
      if (!GENRES.includes(name)) throw new Error(`El género "${name}" de ${g.title} no está en GENRES`);
    }
  }

  await prisma.$transaction([
    prisma.pageView.deleteMany(), prisma.reviewLike.deleteMany(), prisma.review.deleteMany(), prisma.favorite.deleteMany(),
    prisma.userGame.deleteMany(), prisma.follow.deleteMany(), prisma.session.deleteMany(),
    prisma.user.deleteMany(), prisma.gameGenre.deleteMany(), prisma.game.deleteMany(),
    prisma.genre.deleteMany(), prisma.company.deleteMany(),
  ]);

  const genres = new Map<string, string>();
  for (const name of GENRES) {
    const g = await prisma.genre.create({ data: { name, slug: slugify(name) } });
    genres.set(name, g.id);
  }

  const company = async (name: string) =>
    (await prisma.company.upsert({ where: { name }, create: { name }, update: {} })).id;

  const games = [];
  for (const g of GAMES) {
    games.push(
      await prisma.game.create({
        data: {
          title: g.title,
          slug: slugify(g.title),
          description: g.description,
          coverUrl: imageUrl(g.cover, g.title),
          releaseDate: new Date(`${g.year}-01-01`),
          developerId: await company(g.dev),
          publisherId: await company(g.pub),
          genres: { create: g.genres.map((name) => ({ genreId: genres.get(name)! })) },
        },
      }),
    );
  }

  const passwordHash = await bcrypt.hash("password123", 10);
  const users = [];
  for (const u of USERS) {
    users.push(
      await prisma.user.create({
        data: {
          ...u,
          avatarUrl: imageUrl(u.avatarUrl, u.username),
          birthDate: new Date(u.birthDate),
          trueGamerSince: u.trueGamer ? new Date() : null,
          email: `${u.username}@example.com`,
          passwordHash,
        },
      }),
    );
  }

  const statuses: PlayStatus[] = ["COMPLETED", "COMPLETED", "PLAYING", "ABANDONED", "BACKLOG"];
  for (const user of users) {
    for (const game of games) {
      if (rand() < 0.3) continue;
      const status = pick(statuses);
      await prisma.userGame.create({
        data: {
          userId: user.id,
          gameId: game.id,
          status,
          rating: status === "BACKLOG" ? null : 4 + Math.floor(rand() * 7),
          hoursToComplete: status === "COMPLETED" ? 10 + Math.floor(rand() * 90) : null,
          platinum: status === "COMPLETED" && rand() < 0.35,
        },
      });
      if (status !== "BACKLOG" && rand() < 0.5) {
        await prisma.review.create({
          data: {
            userId: user.id,
            gameId: game.id,
            body: pick([
              "Me ha encantado de principio a fin. La dirección artística es una pasada.",
              "Buen juego, aunque se me hizo largo hacia el final.",
              "No es para mí, pero entiendo por qué gusta tanto.",
              "Uno de los mejores que he jugado en años. Imprescindible.",
              "La música y el ritmo de combate son lo mejor. La historia, regulera.",
            ]),
          },
        });
      }
    }
    for (const game of games.filter(() => rand() < 0.25).slice(0, 4)) {
      await prisma.favorite.create({ data: { userId: user.id, gameId: game.id } });
    }
  }

  // Seguidores y likes
  for (const a of users) for (const b of users) if (a.id !== b.id && rand() < 0.6) {
    await prisma.follow.create({ data: { followerId: a.id, followingId: b.id } });
  }
  const reviews = await prisma.review.findMany();
  for (const r of reviews) {
    const likers = users.filter((u) => u.id !== r.userId && rand() < 0.5);
    for (const u of likers) await prisma.reviewLike.create({ data: { userId: u.id, reviewId: r.id } });
    await prisma.review.update({ where: { id: r.id }, data: { likeCount: likers.length } });
  }

  for (const game of games) await recalculateGameStats(game.id, prisma);

  // Administrador de desarrollo. Cambia la contraseña si despliegas la app en algún sitio.
  await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@example.com",
      firstName: "Admin",
      lastName: "GameCritic",
      birthDate: new Date("1990-01-01"),
      role: "ADMIN",
      passwordHash: await bcrypt.hash("admin1234", 10),
    },
  });

  // Visitas de ejemplo de los últimos 30 días para que /admin/analytics tenga datos.
  // (En la web real solo se guardan si el visitante acepta las cookies de analítica.)
  const paths = ["/", "/", "/", "/search", "/true-gamer", "/info", ...games.map((g) => `/games/${g.slug}`), ...users.map((u) => `/u/${u.username}`)];
  const searches = ["zelda", "elden", "rpg", "mario", "souls", "indie"];
  const referrers = [null, null, null, "google.com", "twitter.com", "reddit.com", "duckduckgo.com"];
  const devices = [
    ["desktop", "Chrome", "Windows"], ["desktop", "Firefox", "Linux"], ["desktop", "Safari", "macOS"],
    ["mobile", "Chrome", "Android"], ["mobile", "Safari", "iOS"], ["tablet", "Safari", "iOS"],
  ];
  const views: Prisma.PageViewCreateManyInput[] = [];
  for (let v = 0; v < 160; v++) {
    const visitorId = `seed-${v}`;
    const [device, browser, os] = pick(devices);
    const user = rand() < 0.3 ? pick(users) : null;
    const referrer = pick(referrers);
    const visits = 1 + Math.floor(rand() * 4);
    for (let i = 0; i < visits; i++) {
      const start = Date.now() - Math.floor(rand() * 30 * 86400000);
      const pages = 1 + Math.floor(rand() * 6);
      for (let j = 0; j < pages; j++) {
        const page = pick(paths);
        views.push({
          visitorId, userId: user?.id ?? null, path: page, device, browser, os, language: pick(["es", "es", "es", "en"]),
          query: page === "/search" ? pick(searches) : null,
          referrer: j === 0 ? referrer : null,
          createdAt: new Date(start + j * 45000),
        });
      }
    }
  }
  await prisma.pageView.createMany({ data: views });

  console.log(`Seed listo: ${games.length} juegos, ${users.length} usuarios, ${reviews.length} reseñas.`);
  console.log(`Administrador: usuario "admin", contraseña "admin1234".`);
  console.log(`TRUE GAMER de ejemplo: ${USERS.filter((u) => u.trueGamer).map((u) => u.username).join(", ") || "ninguno"}.`);
}

main().finally(() => prisma.$disconnect());
