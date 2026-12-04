// src/app/template.tsx — re-mounts on every navigation, giving each page a gentle entrance.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
