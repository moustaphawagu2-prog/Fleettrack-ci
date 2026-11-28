"use client";
import { useRef } from "react";
export default function Supprimer({ action, id, nom }: { action: (fd: FormData) => Promise<void>; id: string; nom: string }) {
  const d = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => d.current?.showModal()} className="text-xs font-semibold text-alerte underline">Supprimer</button>
      <dialog ref={d} className="rounded-2xl p-6 shadow-doux backdrop:bg-black/40">
        <p className="mb-4 max-w-xs">Supprimer définitivement <b>{nom}</b> ? Cette action est irréversible.</p>
        <form action={action} className="flex gap-2">
          <input type="hidden" name="id" value={id} />
          <button className="rounded-xl bg-alerte px-4 py-2 font-semibold text-white">Supprimer</button>
          <button type="button" onClick={() => d.current?.close()} className="rounded-xl border px-4 py-2">Annuler</button>
        </form>
      </dialog>
    </>
  );
}
