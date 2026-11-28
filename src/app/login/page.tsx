import { supabaseServeur } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";
export default async function Login() {
  const sb = await supabaseServeur();
  const { data } = await sb.from("entreprise_publique").select("nom, logo_url").maybeSingle();
  return <LoginForm logo={data?.logo_url ?? null} nom={data?.nom ?? "FleetTrack CI"} />;
}
