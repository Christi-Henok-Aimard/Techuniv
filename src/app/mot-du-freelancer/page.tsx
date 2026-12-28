/* Page Mot du freelancer - Expériences et ambitions */

import { FreelancerIntro } from "@/components/FreelancerPage";
import { Navbar } from "@/components/Navbar";

export default function MotFreelancerPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <section className="py-24 bg-apple-light-50 dark:bg-apple-dark-950">
        <div className="max-w-4xl mx-auto px-6">
          <aside className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
            <strong>Texte de démonstration.</strong> Le parcours et les expériences présentés sont provisoires ; remplacez-les par le mot réel du freelancer avant publication officielle.
          </aside>
          <FreelancerIntro />
        </div>
      </section>
    </div>
  );
}