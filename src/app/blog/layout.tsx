import Link from "next/link";
import { Wallpaper } from "@/components/wallpaper";

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="blog">
      <Wallpaper />
      <nav className="blog-nav" aria-label="Site">
        <Link href="/">Minimal home</Link>
        <Link href="/#mess">Not minimal home</Link>
        <Link href="/blog">Blog</Link>
      </nav>
      <div className="paper">{children}</div>
    </main>
  );
}
