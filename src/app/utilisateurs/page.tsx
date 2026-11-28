import { supabaseServeur } from "@/lib/supabase/server";
import { LIBELLE, type Role } from "@/lib/roles";
import { basculerActif } from "./actions";
import Formulaire from "./Formulaire";

export default async function Utilisateurs() {
  const sb = await supabaseServeur();
  const { data } = await sb.from("users").select("id, nom, email, role, niveau_securite, actif, dernier_acces").order("created_at");
  const fmt = (d: string | null) => d ? new Date(d).toLocaleDateString("fr-FR") : "—";
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <h1 className="text-2xl font-bold">Utilisateurs</h1>
      <Formulaire />
      <div className="carte overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-perle text-slate-600"><tr>
            <th className="p-3">Utilisateur</th><th>Rôle</th><th>Statut</th><th>Dernier accès</th><th></th></tr></thead>
          <tbody>{data?.map(u => (
            <tr key={u.id} className="border-t">
              <td className="p-3"><b>{u.nom}</b><br /><span className="text-slate-500">{u.email}</span></td>
              <td><span className="rounded-full bg-marine px-3 py-1 text-xs text-white">{LIBELLE[u.role as Role]} · N{u.niveau_securite}</span></td>
              <td>{u.actif ? "Actif" : "Désactivé"}</td><td>{fmt(u.dernier_acces)}</td>
              <td><form action={basculerActif}>
                <input type="hidden" name="id" value={u.id} /><input type="hidden" name="actif" value={String(u.actif)} />
                <button className="text-xs font-semibold text-marine underline">{u.actif ? "Désactiver" : "Réactiver"}</button>
              </form></td>
            </tr>))}</tbody>
        </table>
      </div>
    </main>
  );
}
