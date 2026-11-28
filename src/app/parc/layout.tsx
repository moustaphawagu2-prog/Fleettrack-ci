import Link from "next/link";
export default function ParcLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <nav className="flex items-center gap-3 text-sm font-semibold">
        <Link href="/dashboard" className="text-slate-500">← Tableau de bord</Link>
        <Link href="/parc/camions" className="rounded-xl bg-marine px-4 py-2 text-white">Camions</Link>
        <Link href="/parc/engins" className="rounded-xl border border-or px-4 py-2">Engins</Link>
      </nav>
      {children}
    </main>
  );
}
