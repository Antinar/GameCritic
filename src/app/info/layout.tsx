import { InfoNav } from "./InfoNav";

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="info">
      <InfoNav />
      <article className="info-body">{children}</article>
    </div>
  );
}
