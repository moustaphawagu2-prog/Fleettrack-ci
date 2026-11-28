import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import Form from "./Form";
export default async function Parametres() {
  const sb = await supabaseServeur();
  const { data } = await sb.from("entreprises").select("*").limit(1).maybeSingle();
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Paramètres de l'entreprise</h1>
      <p className="text-sm text-slate-600">Ces informations apparaissent sur tous les devis, factures et contrats PDF.</p>
      <Form e={(data ?? {}) as Record<string, string | null>} />
    </main>
  );
}
