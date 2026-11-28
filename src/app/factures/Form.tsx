"use client";
import FormDocument from "@/components/FormDocument";
import { creerDocument } from "../devis/actions";
export default function Form({ clients }: { clients: { id: string; raison_sociale: string }[] }) {
  return <FormDocument type="factures" clients={clients} action={creerDocument.bind(null, "factures")} />;
}
