/* Page Formation - Formulaire de demande de formation */

import { FormationForm } from "@/components/FormationForm";
import { Navbar } from "@/components/Navbar";
import { VerifiedAccountGate } from "@/components/VerifiedAccountGate";

export default function FormationPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="bg-apple-light-50 dark:bg-apple-dark-950">
        <VerifiedAccountGate>
          <FormationForm />
        </VerifiedAccountGate>
      </main>
    </div>
  );
}