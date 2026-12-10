// PostgreSQL de desarrollo sin instalar nada: lo descarga npm (paquete embedded-postgres)
// y funciona igual en Linux, Windows y macOS.
//   npm run db:local
// Usa el usuario, la contraseña, el puerto y la base de datos de DATABASE_URL (.env).
// Los datos se guardan en la carpeta .pgdata/ del proyecto. Ctrl+C para pararlo.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { join } from "node:path";

try {
  process.loadEnvFile(".env");
} catch {
  // Sin .env: se usa DATABASE_URL del entorno o el valor por defecto.
}

const url = new URL(
  process.env.DATABASE_URL ?? "postgresql://gamecritic:gamecritic@localhost:5432/gamecritic",
);
const user = decodeURIComponent(url.username) || "gamecritic";
const password = decodeURIComponent(url.password) || "gamecritic";
const port = Number(url.port) || 5432;
const database = url.pathname.replace(/^\//, "") || "gamecritic";
const databaseDir = join(process.cwd(), ".pgdata");
const firstRun = !existsSync(join(databaseDir, "PG_VERSION"));

const pg = new EmbeddedPostgres({
  databaseDir,
  user,
  password,
  port,
  persistent: true,
  onLog: () => {},
});

async function main() {
  if (firstRun) {
    console.log("Creando la base de datos en .pgdata/ (solo la primera vez)...");
    await pg.initialise();
  }
  await pg.start();
  if (firstRun) await pg.createDatabase(database);

  console.log(`PostgreSQL escuchando en localhost:${port} (base de datos "${database}", usuario "${user}").`);
  if (firstRun) console.log("Primera vez: en otra terminal ejecuta  npx prisma migrate dev");
  console.log("Déjalo abierto mientras trabajas. Ctrl+C para pararlo.");
}

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  console.log("\nParando PostgreSQL...");
  await pg.stop().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

main().catch(async (err) => {
  console.error("No se pudo arrancar PostgreSQL:", err instanceof Error ? err.message : err);
  if (String(err).includes("in use") || String(err).includes("5432")) {
    console.error(`¿Hay ya otro PostgreSQL usando el puerto ${port}? Páralo o cambia el puerto en DATABASE_URL.`);
  }
  await pg.stop().catch(() => {});
  process.exit(1);
});
