/* Page Besoins clients - Formulaire de contact */

import { ClientNeedsForm } from "@/components/NeedsFormPage";
import { Navbar } from "@/components/Navbar";
import { VerifiedAccountGate } from "@/components/VerifiedAccountGate";

export default function BesoinsClientsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="bg-apple-light-50 dark:bg-apple-dark-950">
        <VerifiedAccountGate>
          <ClientNeedsForm />
        </VerifiedAccountGate>
      </main>
    </div>
  );
}