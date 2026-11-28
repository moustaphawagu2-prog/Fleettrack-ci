import "./globals.css";
export const metadata = { title: "FleetTrack CI", description: "Gestion de location d'engins" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
