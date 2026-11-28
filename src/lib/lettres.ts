const U = ["zéro","un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix","onze","douze","treize","quatorze","quinze","seize","dix-sept","dix-huit","dix-neuf"];
const D = ["","","vingt","trente","quarante","cinquante","soixante"];
function moins100(n: number, fin: boolean): string {
  if (n < 20) return U[n];
  if (n < 70) { const d = Math.floor(n / 10), u = n % 10; return D[d] + (u === 1 ? " et un" : u ? "-" + U[u] : ""); }
  if (n < 80) { const u = n - 60; return "soixante" + (u === 11 ? " et onze" : "-" + U[u]); }
  const u = n - 80; return u === 0 ? (fin ? "quatre-vingts" : "quatre-vingt") : "quatre-vingt-" + U[u];
}
function sousMille(n: number, fin: boolean): string {
  const c = Math.floor(n / 100), r = n % 100;
  if (c === 0) return moins100(r, fin);
  const cent = c === 1 ? "cent" : U[c] + " cent" + (r === 0 && fin ? "s" : "");
  return r === 0 ? cent : cent + " " + moins100(r, fin);
}
export function nombreEnLettres(n: number): string {
  if (n === 0) return "zéro";
  const mil = Math.floor(n / 1e9), m = Math.floor((n % 1e9) / 1e6), k = Math.floor((n % 1e6) / 1e3), r = n % 1e3;
  const p: string[] = [];
  if (mil) p.push(sousMille(mil, false) + " milliard" + (mil > 1 ? "s" : ""));
  if (m) p.push(sousMille(m, false) + " million" + (m > 1 ? "s" : ""));
  if (k) p.push(k === 1 ? "mille" : sousMille(k, false) + " mille");
  if (r) p.push(sousMille(r, true));
  return p.join(" ");
}
export function montantEnLettres(n: number): string {
  n = Math.round(n);
  const s = nombreEnLettres(n) + (n > 0 && n % 1e6 === 0 ? " de" : "") + (n <= 1 ? " franc CFA" : " francs CFA");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
