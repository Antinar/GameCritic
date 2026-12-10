import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { cleanPage, isBot, parseUserAgent, primaryLanguage, referrerHost } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { CONSENT_COOKIE, VISITOR_COOKIE, VISITOR_MAX_AGE_DAYS, parseConsent } from "@/lib/consent";
import { prisma } from "@/lib/db";

const bodySchema = z.object({
  page: z.string().max(1000),
  referrer: z.string().max(1000).nullable().optional(),
});

const noContent = () => new NextResponse(null, { status: 204 });

/** Registra una visita. Sin consentimiento de analítica no guarda nada. */
export async function POST(req: Request) {
  const jar = await cookies();
  if (parseConsent(jar.get(CONSENT_COOKIE)?.value) !== "all") return noContent();

  const h = await headers();
  const ua = h.get("user-agent") ?? "";
  if (isBot(ua)) return noContent();

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return noContent();
  const page = cleanPage(parsed.data.page);
  if (!page) return noContent();

  let visitorId = jar.get(VISITOR_COOKIE)?.value;
  if (!visitorId || !/^[0-9a-f-]{36}$/.test(visitorId)) visitorId = randomUUID();

  const user = await getCurrentUser();
  await prisma.pageView.create({
    data: {
      visitorId,
      userId: user?.id ?? null,
      ...page,
      referrer: referrerHost(parsed.data.referrer, h.get("host")),
      language: primaryLanguage(h.get("accept-language")),
      ...parseUserAgent(ua),
    },
  });

  // Se renueva en cada visita, hasta 13 meses desde la última.
  jar.set(VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: VISITOR_MAX_AGE_DAYS * 24 * 60 * 60,
  });
  return noContent();
}

/** Retirar el consentimiento: borra las visitas de este navegador y su cookie. */
export async function DELETE() {
  const jar = await cookies();
  const visitorId = jar.get(VISITOR_COOKIE)?.value;
  if (visitorId) await prisma.pageView.deleteMany({ where: { visitorId } });
  jar.delete(VISITOR_COOKIE);
  return noContent();
}
