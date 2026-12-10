import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { ageFrom } from "./age";

const PAGE_SIZE = 24;
const PROFILE_LIST = 48; // elementos por lista en el perfil

// Campos públicos de un usuario (nunca el hash ni el email).
export const publicUser = { id: true, username: true, firstName: true, lastName: true, avatarUrl: true, trueGamer: true } as const;

export const gameCard = {
  id: true,
  slug: true,
  title: true,
  coverUrl: true,
  releaseDate: true,
  ratingAvg: true,
  ratingCount: true,
} as const;

export type GameSort = "popular" | "rating" | "recent" | "title";

const orderBy: Record<GameSort, Prisma.GameOrderByWithRelationInput[]> = {
  popular: [{ playerCount: "desc" }, { ratingCount: "desc" }],
  rating: [{ ratingAvg: { sort: "desc", nulls: "last" } }, { ratingCount: "desc" }],
  recent: [{ releaseDate: { sort: "desc", nulls: "last" } }],
  title: [{ title: "asc" }],
};

/** Búsqueda de juegos por título, desarrolladora/publisher o género. */
export async function searchGames(opts: { q?: string; genre?: string; sort?: GameSort; page?: number }) {
  const q = opts.q?.trim();
  const page = Math.max(1, Math.floor(opts.page || 1));
  const where: Prisma.GameWhereInput = {
    AND: [
      q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { developer: { name: { contains: q, mode: "insensitive" } } },
              { publisher: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {},
      opts.genre ? { genres: { some: { genre: { slug: opts.genre } } } } : {},
    ],
  };
  const [games, total] = await Promise.all([
    prisma.game.findMany({
      where,
      select: gameCard,
      orderBy: orderBy[opts.sort ?? "popular"] ?? orderBy.popular,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.game.count({ where }),
  ]);
  return { games, total, page, pageSize: PAGE_SIZE };
}

export async function getGameDetail(slug: string, viewerId?: string) {
  const game = await prisma.game.findUnique({
    where: { slug },
    include: {
      developer: true,
      publisher: true,
      genres: { include: { genre: true } },
    },
  });
  if (!game) return null;

  const [myEntry, myFavorite, myReview] = viewerId
    ? await Promise.all([
        prisma.userGame.findUnique({ where: { userId_gameId: { userId: viewerId, gameId: game.id } } }),
        prisma.favorite.findUnique({ where: { userId_gameId: { userId: viewerId, gameId: game.id } } }),
        prisma.review.findUnique({ where: { userId_gameId: { userId: viewerId, gameId: game.id } } }),
      ])
    : [null, null, null];

  return {
    ...game,
    genres: game.genres.map((g) => g.genre),
    viewer: viewerId ? { entry: myEntry, favorite: !!myFavorite, review: myReview } : null,
  };
}

/** Reseñas de un juego. Las de los TRUE GAMER van siempre primero. */
export async function getGameReviews(gameId: string, viewerId?: string, sort: "popular" | "recent" = "popular") {
  const reviews = await prisma.review.findMany({
    where: { gameId },
    orderBy: [
      { user: { trueGamer: "desc" } },
      ...(sort === "recent" ? [{ createdAt: "desc" as const }] : [{ likeCount: "desc" as const }, { createdAt: "desc" as const }]),
    ],
    take: 50,
    include: {
      user: { select: publicUser },
      likes: viewerId ? { where: { userId: viewerId }, select: { userId: true } } : false,
    },
  });
  // Añadimos la nota que el autor le puso al juego.
  const ratings = await prisma.userGame.findMany({
    where: { gameId, userId: { in: reviews.map((r) => r.userId) } },
    select: { userId: true, rating: true },
  });
  const ratingBy = new Map(ratings.map((r) => [r.userId, r.rating]));
  return reviews.map(({ likes, ...r }) => ({
    ...r,
    rating: ratingBy.get(r.userId) ?? null,
    likedByViewer: Array.isArray(likes) && likes.length > 0,
  }));
}

/**
 * Búsqueda de usuarios por nombre de usuario, nombre o apellidos.
 * Las búsquedas por fragmento usan los índices trigram de PostgreSQL.
 * Primero los que empiezan por el texto buscado y luego el resto.
 */
export async function searchUsers(q: string, take = 20, page = 1) {
  const term = q.trim().slice(0, 50);
  if (term.length < 2) return [];
  const users = await prisma.user.findMany({
    where: {
      OR: [
        { username: { contains: term, mode: "insensitive" } },
        { firstName: { contains: term, mode: "insensitive" } },
        { lastName: { contains: term, mode: "insensitive" } },
      ],
    },
    select: { ...publicUser, _count: { select: { followers: true } } },
    orderBy: { username: "asc" },
    skip: (Math.max(1, page) - 1) * take,
    take,
  });
  const t = term.toLowerCase();
  const score = (u: (typeof users)[number]) => Number(u.username.startsWith(t)) * 2 + Number(u.trueGamer);
  return users.sort((a, b) => score(b) - score(a));
}

export async function getProfile(username: string, viewerId?: string) {
  const user = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
    select: {
      ...publicUser,
      bio: true,
      birthDate: true,
      createdAt: true,
      _count: { select: { followers: true, following: true, reviews: true } },
      favorites: { orderBy: { createdAt: "asc" }, take: PROFILE_LIST, select: { game: { select: gameCard } } },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { game: { select: gameCard } },
      },
    },
  });
  if (!user) return null;

  // Cada lista va paginada por su índice (userId, status, updatedAt): un perfil con
  // miles de juegos no carga todos de golpe.
  const entrySelect = { status: true, rating: true, platinum: true, hoursToComplete: true, game: { select: gameCard } } as const;
  const [backlog, played, playedCount, backlogCount, follow] = await Promise.all([
    prisma.userGame.findMany({
      where: { userId: user.id, status: "BACKLOG" },
      orderBy: { updatedAt: "desc" },
      take: PROFILE_LIST,
      select: { game: { select: gameCard } },
    }),
    prisma.userGame.findMany({
      where: { userId: user.id, status: { not: "BACKLOG" } },
      orderBy: { updatedAt: "desc" },
      take: PROFILE_LIST,
      select: entrySelect,
    }),
    prisma.userGame.count({ where: { userId: user.id, status: { not: "BACKLOG" } } }),
    prisma.userGame.count({ where: { userId: user.id, status: "BACKLOG" } }),
    viewerId && viewerId !== user.id
      ? prisma.follow.findUnique({ where: { followerId_followingId: { followerId: viewerId, followingId: user.id } } })
      : null,
  ]);

  const { birthDate, favorites, ...rest } = user;
  return {
    ...rest,
    age: ageFrom(birthDate),
    favorites: favorites.map((f) => f.game),
    backlog: backlog.map((e) => e.game),
    backlogCount,
    played,
    playedCount,
    isMe: viewerId === user.id,
    isFollowing: !!follow,
  };
}
