import Link from "next/link";
import Form from "./Form";
export default function Demo() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-4 sm:py-12">
      <Link href="/" className="text-sm text-slate-500">← Accueil</Link>
      <h1 className="text-2xl font-bold">Demander une démonstration privée</h1>
      <p className="text-sm text-slate-600">Laissez vos coordonnées : nous vous rappelons pour organiser la démonstration.</p>
      <Form />
    </main>
  );
}
