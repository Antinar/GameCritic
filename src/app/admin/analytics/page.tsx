import Link from "next/link";
import { Prisma } from "@prisma/client";
import { RETENTION_DAYS } from "@/lib/analytics";
import { prisma } from "@/lib/db";

const RANGES = [7, 30, 90, 365] as const;
const TZ = "Europe/Madrid";

type Field = "path" | "referrer" | "device" | "browser" | "os" | "query" | "language";
const NULLABLE: Field[] = ["referrer", "query", "language"];

/** Las N filas más repetidas de un campo en el periodo. */
async function top(field: Field, since: Date, take = 8) {
  const rows = await prisma.pageView.groupBy({
    by: [field],
    where: { createdAt: { gte: since }, ...(NULLABLE.includes(field) ? { [field]: { not: null } } : {}) },
    _count: { _all: true },
    orderBy: { _count: { [field]: "desc" } },
    take,
  });
  return rows.map((r) => ({ label: String(r[field]), count: r._count._all }));
}

const DEVICE_NAMES: Record<string, string> = { desktop: "Ordenador", mobile: "Móvil", tablet: "Tablet" };
const fmt = (n: number) => n.toLocaleString("es-ES");

export default async function AdminAnalytics({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const days = RANGES.find((r) => String(r) === d) ?? 30;
  const since = new Date(Date.now() - days * 86400000);

  // Limpieza: lo que pasa de 13 meses se borra (lo promete la política de privacidad).
  await prisma.pageView.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - RETENTION_DAYS * 86400000) } } });

  const [totals, perDay, pages, referrers, devices, browsers, systems, searches, languages] = await Promise.all([
    prisma.$queryRaw<{ views: bigint; visitors: bigint; users: bigint; visits: bigint }[]>(Prisma.sql`
      SELECT count(*) AS views,
             count(DISTINCT "visitorId") AS visitors,
             count(DISTINCT "userId") AS users,
             count(DISTINCT ("visitorId", date_trunc('day', "createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${TZ}))) AS visits
      FROM "PageView" WHERE "createdAt" >= ${since}`),
    prisma.$queryRaw<{ day: Date; views: bigint; visitors: bigint }[]>(Prisma.sql`
      SELECT d.day, count(p.id) AS views, count(DISTINCT p."visitorId") AS visitors
      FROM generate_series(
             date_trunc('day', (now() AT TIME ZONE ${TZ}) - make_interval(days => ${days - 1}::int)),
             date_trunc('day', now() AT TIME ZONE ${TZ}), interval '1 day') AS d(day)
      LEFT JOIN "PageView" p
        ON date_trunc('day', p."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${TZ}) = d.day AND p."createdAt" >= ${since}
      GROUP BY d.day ORDER BY d.day`),
    top("path", since, 10),
    top("referrer", since),
    top("device", since),
    top("browser", since),
    top("os", since),
    top("query", since, 10),
    top("language", since, 5),
  ]);

  const t = totals[0];
  const views = Number(t.views);
  const visitors = Number(t.visitors);
  const series = perDay.map((r) => ({ day: r.day, views: Number(r.views), visitors: Number(r.visitors) }));
  const max = Math.max(1, ...series.map((s) => s.views));

  // Ponemos el título del juego o el nombre del usuario en lugar de la ruta.
  const slugs = pages.filter((p) => p.label.startsWith("/games/")).map((p) => p.label.slice(7));
  const games = slugs.length ? await prisma.game.findMany({ where: { slug: { in: slugs } }, select: { slug: true, title: true } }) : [];
  const titles = new Map(games.map((g) => [`/games/${g.slug}`, g.title]));
  const pageName = (path: string) =>
    path === "/" ? "Inicio" : titles.get(path) ?? (path.startsWith("/u/") ? `Perfil @${path.slice(3)}` : path);

  const dayLabel = (date: Date) => date.toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <>
      <div className="admin-head">
        <h1>Analíticas</h1>
        <div className="row">
          {RANGES.map((r) => (
            <Link key={r} href={`/admin/analytics?d=${r}`} className={`tag${r === days ? " tag-on" : ""}`}>
              {r === 365 ? "1 año" : `${r} días`}
            </Link>
          ))}
        </div>
      </div>
      <p className="muted small">
        Solo se cuentan los visitantes que han aceptado las cookies de analítica. No se cuentan las páginas del panel de
        admin. Las visitas se borran a los {Math.round(RETENTION_DAYS / 30)} meses.
      </p>

      <div className="stats">
        <Stat label="Páginas vistas" value={fmt(views)} />
        <Stat label="Visitantes únicos" value={fmt(visitors)} />
        <Stat label="Visitas" value={fmt(Number(t.visits))} sub="visitante y día" />
        <Stat label="Páginas por visita" value={Number(t.visits) ? (views / Number(t.visits)).toLocaleString("es-ES", { maximumFractionDigits: 1 }) : "–"} />
        <Stat label="Usuarios con sesión" value={fmt(Number(t.users))} sub="registrados que visitaron" />
      </div>

      <h2>Páginas vistas por día</h2>
      {views === 0 ? (
        <p className="muted">Todavía no hay visitas en este periodo.</p>
      ) : (
        <>
          <div className="bars" role="img" aria-label={`Páginas vistas por día en los últimos ${days} días`}>
            {series.map((s) => (
              <div
                key={s.day.toISOString()}
                className="bar"
                style={{ height: `${(s.views / max) * 100}%` }}
                title={`${dayLabel(s.day)}: ${fmt(s.views)} páginas vistas, ${fmt(s.visitors)} visitantes`}
              />
            ))}
          </div>
          <div className="bars-axis">
            <span>{dayLabel(series[0].day)}</span>
            <span>máx. {fmt(max)} al día</span>
            <span>{dayLabel(series[series.length - 1].day)}</span>
          </div>
        </>
      )}

      <div className="analytics-grid">
        <Share title="Páginas más vistas" rows={pages.map((p) => ({ ...p, label: pageName(p.label), href: p.label }))} total={views} />
        <Share title="Búsquedas más hechas" rows={searches.map((s) => ({ ...s, href: `/search?q=${encodeURIComponent(s.label)}` }))} total={null} empty="Nadie ha buscado nada." />
        <Share title="Webs de procedencia" rows={referrers} total={null} empty="Todas las visitas son directas." />
        <Share title="Dispositivo" rows={devices.map((r) => ({ ...r, label: DEVICE_NAMES[r.label] ?? r.label }))} total={views} />
        <Share title="Navegador" rows={browsers} total={views} />
        <Share title="Sistema operativo" rows={systems} total={views} />
        <Share title="Idioma" rows={languages.map((r) => ({ ...r, label: r.label.toUpperCase() }))} total={views} />
      </div>
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

/** Lista con barra de proporción. Con total=null la barra es relativa al primero. */
function Share({ title, rows, total, empty = "Sin datos." }: { title: string; rows: { label: string; count: number; href?: string }[]; total: number | null; empty?: string }) {
  const base = total ?? Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="card">
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {rows.length === 0 ? (
        <p className="muted small">{empty}</p>
      ) : (
        <ul className="share-list">
          {rows.map((r) => (
            <li key={r.label + (r.href ?? "")} className="share-row">
              <span className="share-label" title={r.href ?? r.label}>
                {r.href ? <Link href={r.href}>{r.label}</Link> : r.label}
              </span>
              <span className="muted">
                {fmt(r.count)}
                {total ? ` · ${Math.round((r.count / base) * 100)} %` : ""}
              </span>
              <span className="share-track"><span className="share-fill" style={{ width: `${(r.count / base) * 100}%`, display: "block" }} /></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
