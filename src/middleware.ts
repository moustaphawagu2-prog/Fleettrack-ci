import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { NIVEAU, ROUTES, type Role } from "@/lib/roles";
import { PIN_COOKIE, signer } from "@/lib/pin-cookie";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const p = req.nextUrl.pathname;
  const vers = (u: string) => NextResponse.redirect(new URL(u, req.url));
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => req.cookies.getAll(),
      setAll: (l) => l.forEach(({ name, value, options }) => res.cookies.set(name, value, options)) } });
  const { data: { user } } = await sb.auth.getUser();
  if (p === "/" || p.startsWith("/demo") || p.startsWith("/login")) return res;
  if (!user) return vers("/login");
  const pin = req.cookies.get(PIN_COOKIE)?.value;
  if (pin !== (await signer(user.id))) return vers("/login");
  const { data: profil } = await sb.from("users").select("role, actif").eq("id", user.id).single();
  if (!profil || !profil.actif) return vers("/login?erreur=desactive");
  const regle = ROUTES.find(([pref]) => p.startsWith(pref));
  if (regle && NIVEAU[profil.role as Role] < regle[1]) return vers("/dashboard");
  return res;
}
export const config = { matcher: ["/((?!_next|favicon|logo.jpg).*)"] };
