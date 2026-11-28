import Link from "next/link";
export default function Pagination({ page, total, taille, base }: { page: number; total: number; taille: number; base: string }) {
  const pages = Math.max(1, Math.ceil(total / taille));
  const lien = (p: number) => `${base}${base.includes("?") ? "&" : "?"}page=${p}`;
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-600">{total} résultat(s) — page {page}/{pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link href={lien(page - 1)} className="rounded-xl border px-3 py-1">Précédent</Link>}
        {page < pages && <Link href={lien(page + 1)} className="rounded-xl border px-3 py-1">Suivant</Link>}
      </div>
    </div>
  );
}
