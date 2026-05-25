import Link from "next/link";
import { DashboardStats } from "@/components/DashboardStats";
import { NavBar } from "@/components/NavBar";
import { QuickActions } from "@/components/QuickActions";
import { TeamProgressList } from "@/components/TeamProgressList";

export default function DashboardPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-eyebrow uppercase text-pitch-700">FIFA World Cup 2026</p>
            <h1 className="text-display-md font-display text-ink-900">Your album</h1>
            <p className="mt-1 max-w-xl text-sm text-ink-600">
              Mark stickers as collected, track duplicates for swapping, and share your missing &
              swap lists with one tap.
            </p>
          </div>
          <QuickActions />
        </section>

        <DashboardStats />

        <TeamProgressList />

        <section className="rounded-2xl border border-dashed border-ink-200 bg-white p-6 text-sm text-ink-600">
          <p>
            Need the full grid?{" "}
            <Link href="/album" className="font-semibold text-pitch-700 underline">
              Open the album
            </Link>{" "}
            to tap-mark every sticker.
          </p>
        </section>
      </main>
    </>
  );
}
