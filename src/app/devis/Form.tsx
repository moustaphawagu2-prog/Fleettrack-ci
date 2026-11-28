"use client";
import FormDocument from "@/components/FormDocument";
import { creerDocument } from "./actions";
export default function Form({ clients }: { clients: { id: string; raison_sociale: string }[] }) {
  return <FormDocument type="devis" clients={clients} action={creerDocument.bind(null, "devis")} />;
}
