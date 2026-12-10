import { PrismaClient } from "@prisma/client";

// Reutilizamos una sola instancia en desarrollo (Next recarga los módulos en caliente).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
