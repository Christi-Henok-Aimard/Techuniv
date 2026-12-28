/* Page Mot du freelancer - Expériences et ambitions */

import { FreelancerIntro } from "@/components/FreelancerPage";
import { Navbar } from "@/components/Navbar";

export default function MotFreelancerPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <section className="py-24 bg-apple-light-50 dark:bg-apple-dark-950">
        <div className="max-w-4xl mx-auto px-6">
          <FreelancerIntro />
        </div>
      </section>
    </div>
  );
}