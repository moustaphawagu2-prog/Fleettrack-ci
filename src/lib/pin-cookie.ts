export const PIN_COOKIE = "ft_pin_ok";
export async function signer(valeur: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(process.env.PIN_COOKIE_SECRET!),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(valeur));
  return Array.from(new Uint8Array(s)).map(b => b.toString(16).padStart(2, "0")).join("");
}
