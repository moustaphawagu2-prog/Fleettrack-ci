"use client";
import { useActionState } from "react";
export default function PhotoForm({ id, action }: { id: string; action: (p: { erreur?: string; ok?: string }, fd: FormData) => Promise<{ erreur?: string; ok?: string }> }) {
  const [e, a, p] = useActionState(action, {} as { erreur?: string; ok?: string });
  return (
    <form action={a} className="space-y-2 pt-2">
      <input type="hidden" name="id" value={id} />
      <input type="file" name="photo" required accept="image/jpeg,image/png,image/webp" className="text-sm" />
      <button className="rounded-xl border px-3 py-1 text-sm font-semibold" disabled={p}>Enregistrer la photo</button>
      {e.erreur && <p className="text-xs text-alerte">{e.erreur}</p>}{e.ok && <p className="text-xs text-green-700">{e.ok}</p>}
    </form>
  );
}
