import Link from "next/link";

export function NavBar() {
  return (
    <header className="border-b border-ink-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-ink-900">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-pitch-600 text-sm font-bold text-white"
            aria-hidden
          >
            P
          </span>
          <span className="text-sm font-semibold">Panini Tracker</span>
          <span className="hidden text-xs text-ink-400 sm:inline">· World Cup 2026</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 text-ink-700 hover:bg-ink-50"
          >
            Dashboard
          </Link>
          <Link
            href="/album"
            className="rounded-full px-3 py-1.5 text-ink-700 hover:bg-ink-50"
          >
            Album
          </Link>
        </nav>
      </div>
    </header>
  );
}
