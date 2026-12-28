/* Page Projets - Galerie des réalisations */

import { sampleProjects } from "@/components/ProjectsPage";
import { ProjectCard } from "@/components/ProjectsPage";
import { Navbar } from "@/components/Navbar";

export default function ProjetsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <section className="py-24 bg-apple-light-50 dark:bg-apple-dark-950">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-apple-primary">
              Des idées pensées pour le quotidien
            </p>
            <h1 className="text-4xl font-bold text-apple-dark-900 dark:text-apple-light-50 sm:text-5xl">
              Nos réalisations
            </h1>
            <p className="mt-5 text-lg leading-8 text-apple-gray-600 dark:text-apple-gray-400">
              Découvrez deux projets qui mettent le numérique au service de
              besoins concrets : faciliter la recherche d’une pharmacie de
              garde et accompagner les lecteurs dans leur bibliothèque.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {sampleProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}