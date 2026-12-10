"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { recalculateGameStats } from "@/lib/game-stats";
import { slugify } from "@/lib/slug";
import { activateTrueGamer, deactivateTrueGamer } from "@/lib/true-gamer";
import { deleteImage, saveImage, UploadError } from "@/lib/storage";
import { gameSchema, nameSchema } from "@/lib/validation";

export type FormState = { error?: string; fields?: Record<string, string[] | undefined> } | undefined;

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : undefined;
};

async function companyId(name: string | null | undefined) {
  if (!name) return null;
  const existing = await prisma.company.findFirst({ where: { name: { equals: name, mode: "insensitive" } } });
  return (existing ?? (await prisma.company.create({ data: { name } }))).id;
}

async function uniqueSlug(title: string, exceptId?: string) {
  const base = slugify(title);
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    const clash = await prisma.game.findUnique({ where: { slug }, select: { id: true } });
    if (!clash || clash.id === exceptId) return slug;
  }
}

// ─── Juegos ─────────────────────────────────────────────────────────────────

/** Crea (sin id) o edita (con id) un juego. Usado con useActionState. */
export async function saveGame(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id") || undefined;

  const parsed = gameSchema.safeParse({
    title: str(fd, "title"),
    description: str(fd, "description"),
    releaseDate: str(fd, "releaseDate"),
    developer: str(fd, "developer"),
    publisher: str(fd, "publisher"),
    genreIds: fd.getAll("genreIds").filter((v): v is string => typeof v === "string"),
    coverUrl: str(fd, "coverUrl"),
  });
  if (!parsed.success) return { error: "Revisa los campos marcados", fields: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;

  const previous = id ? await prisma.game.findUnique({ where: { id }, select: { coverUrl: true } }) : null;
  if (id && !previous) return { error: "Ese juego ya no existe" };

  // Portada: un fichero subido gana a la URL escrita; "quitar" la borra.
  let coverUrl = d.coverUrl ?? null;
  const file = fd.get("coverFile");
  if (file instanceof File && file.size > 0) {
    try {
      coverUrl = await saveImage("covers", file, slugify(d.title));
    } catch (e) {
      if (e instanceof UploadError) return { error: e.message, fields: { coverFile: [e.message] } };
      throw e;
    }
  }
  if (fd.get("removeCover") === "on") coverUrl = null;

  const data = {
    title: d.title,
    slug: await uniqueSlug(d.title, id),
    description: d.description,
    releaseDate: d.releaseDate,
    coverUrl,
    developerId: await companyId(d.developer),
    publisherId: await companyId(d.publisher),
  };
  const genres = d.genreIds.map((genreId) => ({ genreId }));

  if (id) {
    await prisma.$transaction([
      prisma.gameGenre.deleteMany({ where: { gameId: id } }),
      prisma.game.update({ where: { id }, data: { ...data, genres: { create: genres } } }),
    ]);
    if (previous?.coverUrl !== coverUrl) await deleteImage(previous?.coverUrl);
  } else {
    await prisma.game.create({ data: { ...data, genres: { create: genres } } });
  }
  revalidatePath("/", "layout");
  redirect(`/admin/games?saved=${encodeURIComponent(d.title)}`);
}

export async function deleteGame(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (!id) return;
  const game = await prisma.game.delete({ where: { id } }).catch(() => null);
  if (game) await deleteImage(game.coverUrl);
  revalidatePath("/", "layout");
  redirect("/admin/games");
}

// ─── Géneros ────────────────────────────────────────────────────────────────

export async function createGenre(fd: FormData) {
  await requireAdmin();
  const name = nameSchema.safeParse(str(fd, "name"));
  if (!name.success) return;
  const slug = slugify(name.data);
  await prisma.genre.upsert({ where: { slug }, create: { name: name.data, slug }, update: {} });
  revalidatePath("/admin/genres");
}

export async function renameGenre(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = nameSchema.safeParse(str(fd, "name"));
  if (!id || !name.success) return;
  await prisma.genre.update({ where: { id }, data: { name: name.data, slug: slugify(name.data) } }).catch(() => null);
  revalidatePath("/", "layout");
}

export async function deleteGenre(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (id) await prisma.genre.delete({ where: { id } }).catch(() => null);
  revalidatePath("/", "layout");
}

// ─── Compañías ──────────────────────────────────────────────────────────────

export async function renameCompany(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = nameSchema.safeParse(str(fd, "name"));
  if (!id || !name.success) return;
  await prisma.company.update({ where: { id }, data: { name: name.data } }).catch(() => null);
  revalidatePath("/", "layout");
}

/** Solo se borran compañías sin juegos, para no dejar fichas a medias. */
export async function deleteCompany(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (!id) return;
  await prisma.company
    .delete({ where: { id, developed: { none: {} }, published: { none: {} } } })
    .catch(() => null);
  revalidatePath("/admin/companies");
}

// ─── Usuarios ───────────────────────────────────────────────────────────────

export async function setUserRole(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id");
  const role = str(fd, "role");
  if (!id || id === me.id || (role !== "ADMIN" && role !== "USER")) return; // no te quites el admin a ti mismo
  await prisma.user.update({ where: { id }, data: { role } }).catch(() => null);
  revalidatePath("/admin/users");
}

/** Regala (on=1) o quita (on=0) la suscripción TRUE GAMER. */
export async function setTrueGamer(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  if (!id) return;
  if (str(fd, "on") === "1") await activateTrueGamer(id);
  else await deactivateTrueGamer(id);
  revalidatePath("/", "layout");
}

/** Borra un usuario y recalcula lo que dependía de él (estadísticas y likes). */
export async function deleteUser(fd: FormData) {
  const me = await requireAdmin();
  const id = str(fd, "id");
  if (!id || id === me.id) return;

  const [entries, favorites, likes, user] = await Promise.all([
    prisma.userGame.findMany({ where: { userId: id }, select: { gameId: true } }),
    prisma.favorite.findMany({ where: { userId: id }, select: { gameId: true } }),
    prisma.reviewLike.findMany({ where: { userId: id }, select: { reviewId: true } }),
    prisma.user.findUnique({ where: { id }, select: { avatarUrl: true } }),
  ]);
  if (!user) return;
  await prisma.user.delete({ where: { id } });
  await deleteImage(user.avatarUrl);

  const gameIds = new Set([...entries, ...favorites].map((e) => e.gameId));
  for (const gameId of gameIds) await recalculateGameStats(gameId);
  for (const { reviewId } of likes) {
    const likeCount = await prisma.reviewLike.count({ where: { reviewId } });
    await prisma.review.update({ where: { id: reviewId }, data: { likeCount } }).catch(() => null);
  }
  revalidatePath("/", "layout");
}
