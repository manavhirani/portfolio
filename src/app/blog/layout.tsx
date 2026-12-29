import Link from "next/link";
import { Wallpaper } from "@/components/wallpaper";

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="blog">
      <Wallpaper />
      <nav className="blog-nav" aria-label="Site">
        <Link href="/">manav hirani</Link>
        <Link href="/#mess">everything else</Link>
        <Link href="/blog">writing</Link>
      </nav>
      <div className="paper">{children}</div>
    </main>
  );
}
