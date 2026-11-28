"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function Rafraichir() {
  const r = useRouter();
  useEffect(() => { const t = setInterval(() => r.refresh(), 30000); return () => clearInterval(t); }, [r]);
  return <p className="text-xs text-slate-500">Mise à jour automatique toutes les 30 secondes.</p>;
}
