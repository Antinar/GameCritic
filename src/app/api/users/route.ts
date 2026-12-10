import { searchUsers } from "@/lib/queries";
import { json } from "@/lib/http";

// GET /api/users?q=ana
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return json({ users: await searchUsers(q) });
}
