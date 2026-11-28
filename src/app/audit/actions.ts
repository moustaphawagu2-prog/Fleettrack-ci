"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
export async function traiterDemande(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("demandes_demo").update({ statut: "traitee" }).eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "DEMO_TRAITEE", p_detail: String(fd.get("id")) });
  revalidatePath("/audit");
}
