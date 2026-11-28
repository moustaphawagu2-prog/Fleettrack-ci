import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import Supprimer from "@/components/Supprimer";
import Form from "./Form";
import { basculerPublication, supprimerTemoignage } from "./actions";
export default async function Temoignages() {
  const sb = await supabaseServeur();
  const { data } = await sb.from("temoignages").select("*").order("created_at", { ascending: false });
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Témoignages</h1>
      <p className="text-sm text-slate-600">N'ajoutez que de vrais avis de clients, avec leur accord. Seuls les avis publiés s'affichent sur la page d'accueil.</p>
      <Form />
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun témoignage pour le moment.</p>}
      <div className="space-y-3">{data?.map(a => (
        <article key={a.id} className="carte space-y-2">
          <p className="text-or">{"★".repeat(a.note)}{"☆".repeat(5 - a.note)}</p><p className="text-sm">{a.texte}</p>
          <p className="text-sm font-semibold">{a.auteur} <span className="font-normal text-slate-600">{[a.fonction, a.entreprise].filter(Boolean).join(", ")}</span></p>
          <div className="flex items-center gap-4 text-sm"><span className={a.publie ? "text-green-700" : "text-slate-500"}>{a.publie ? "Publié" : "Non publié"}</span>
            <form action={basculerPublication}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="publie" value={String(a.publie)} />
              <button className="font-semibold underline">{a.publie ? "Retirer de l'accueil" : "Publier"}</button></form>
            <Supprimer action={supprimerTemoignage} id={a.id} nom={`l'avis de ${a.auteur}`} /></div></article>))}</div>
    </main>
  );
}
