"use client";
import { useEffect, useRef, useState } from "react";
import { envoyerPosition } from "./actions";

export default function Traceur({ missionId }: { missionId: string }) {
  const [actif, setActif] = useState(false);
  const [etat, setEtat] = useState("");
  const watch = useRef<number | null>(null), dernier = useRef(0);
  const verrou = useRef<{ release: () => Promise<void> } | null>(null);

  async function demarrer() {
    if (!("geolocation" in navigator)) { setEtat("La localisation n'est pas disponible sur cet appareil."); return; }
    try { verrou.current = await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen") ?? null; } catch {}
    watch.current = navigator.geolocation.watchPosition(async p => {
      if (Date.now() - dernier.current < 30000) return;          // une position toutes les 30 secondes
      dernier.current = Date.now();
      const r = await envoyerPosition(missionId, p.coords.latitude, p.coords.longitude, p.coords.accuracy, p.coords.speed);
      setEtat("ok" in r ? `Position envoyée à ${new Date().toLocaleTimeString("fr-FR")}` : r.erreur);
    }, err => setEtat(err.code === 1 ? "Autorisez la localisation dans votre navigateur pour partager votre position." : "Position indisponible pour le moment."),
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
    setActif(true); setEtat("Recherche de votre position…");
  }
  function arreter() {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null; verrou.current?.release().catch(() => {}); setActif(false); setEtat("Partage arrêté.");
  }
  useEffect(() => () => { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current); }, []);

  return (
    <div className="space-y-2 rounded-xl bg-perle p-3">
      <p className="text-sm font-bold">Partage de position</p>
      <p className="text-xs text-slate-600">Gardez cette page ouverte et l'écran allumé : le partage s'arrête si le téléphone se verrouille. Il s'arrête aussi à la fin de la mission.</p>
      {actif ? <button type="button" onClick={arreter} className="w-full rounded-xl border border-alerte px-4 py-3 font-semibold text-alerte">Arrêter le partage</button>
             : <button type="button" onClick={demarrer} className="btn w-full">Partager ma position</button>}
      {etat && <p className="text-xs" aria-live="polite">{etat}</p>}
    </div>
  );
}
