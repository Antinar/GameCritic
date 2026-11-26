/* eslint-disable @next/next/no-img-element */

export function Avatar({ user, size = 32 }: { user: { username: string; avatarUrl: string | null }; size?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  if (user.avatarUrl) return <img className="avatar" style={style} src={user.avatarUrl} alt={user.username} />;
  return (
    <span className="avatar avatar-fallback" style={style}>
      {user.username[0]?.toUpperCase()}
    </span>
  );
}
