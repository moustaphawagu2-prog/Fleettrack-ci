import { supabaseAdmin, supabaseServeur } from "@/lib/supabase/server";

export const PHOTO = ["png", "jpeg", "webp"], IMAGE_PDF = ["png", "jpeg"];
function detecter(b: Uint8Array): "png" | "jpeg" | "webp" | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
  return null;
}
// Vérifie le contenu réel du fichier (pas seulement son extension), puis l'envoie dans Supabase Storage
export async function televerser(f: File, dossier: string, autorises: string[], maxOctets: number): Promise<{ url?: string; erreur?: string }> {
  if (f.size > maxOctets) return { erreur: `Fichier trop lourd (${Math.round(maxOctets / 1048576)} Mo maximum).` };
  const buf = new Uint8Array(await f.arrayBuffer()), type = detecter(buf);
  if (!type || !autorises.includes(type)) return { erreur: `Format non accepté (${autorises.join(", ").toUpperCase()} uniquement).` };
  const chemin = `${dossier}/${crypto.randomUUID()}.${type === "jpeg" ? "jpg" : type}`;
  const adm = supabaseAdmin();
  const { error } = await adm.storage.from("assets").upload(chemin, buf, { contentType: `image/${type}`, upsert: false });
  if (error) return { erreur: "Envoi impossible : " + error.message };
  return { url: adm.storage.from("assets").getPublicUrl(chemin).data.publicUrl };
}
// Photo d'un camion ou d'un engin : réservé à l'Admin et au Gestionnaire
export async function poserPhoto(table: "camions" | "engins", id: string, fichier: FormDataEntryValue | null): Promise<string | null> {
  if (!(fichier instanceof File) || fichier.size === 0) return null;
  const sb = await supabaseServeur();
  const { data: role } = await sb.rpc("role_courant");
  if (!["admin", "gestionnaire"].includes(role as string)) return "Action non autorisée.";
  const r = await televerser(fichier, table, PHOTO, 4 * 1048576);
  if (r.erreur) return r.erreur;
  await sb.from(table).update({ photo_url: r.url }).eq("id", id);
  return null;
}
