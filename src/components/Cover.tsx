/* eslint-disable @next/next/no-img-element */

// Portada del juego; si no hay imagen, generamos una con el título y un color estable.
export function Cover({ title, url, large }: { title: string; url: string | null; large?: boolean }) {
  const cls = large ? "cover cover-lg" : "cover";
  if (url) return <img className={cls} src={url} alt={title} />;
  let h = 0;
  for (const c of title) h = (h * 31 + c.charCodeAt(0)) % 360;
  return (
    <div className={`${cls} cover-fallback`} style={{ background: `linear-gradient(160deg, hsl(${h} 45% 35%), hsl(${(h + 40) % 360} 50% 18%))` }}>
      <span>{title}</span>
    </div>
  );
}
