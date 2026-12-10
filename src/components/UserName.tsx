/** Nombre de usuario; los TRUE GAMER salen en dorado con su subtítulo. */
export function UserName({ user, as: Tag = "b" }: { user: { username: string; trueGamer?: boolean }; as?: "b" | "span" | "h1" }) {
  if (!user.trueGamer) return <Tag>{user.username}</Tag>;
  return (
    <span className="true-gamer">
      <Tag className="tg-name">{user.username}</Tag>
      <span className="tg-badge">TRUE GAMER</span>
    </span>
  );
}
