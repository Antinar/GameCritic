// Da (o quita) permisos de administrador a un usuario existente.
//   npm run make-admin -- nombre_de_usuario
//   npm run make-admin -- nombre_de_usuario --quitar
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const [username, flag] = process.argv.slice(2);

async function main() {
  if (!username) {
    console.error("Uso: npm run make-admin -- <usuario> [--quitar]");
    process.exit(1);
  }
  const role = flag === "--quitar" ? "USER" : "ADMIN";
  const user = await prisma.user.update({ where: { username: username.toLowerCase() }, data: { role } }).catch(() => null);
  if (!user) {
    console.error(`No existe el usuario "${username}"`);
    process.exit(1);
  }
  console.log(role === "ADMIN" ? `${user.username} ahora es administrador.` : `${user.username} ya no es administrador.`);
}

main().finally(() => prisma.$disconnect());
