/* Page d'accueil - TECHUNIV
   Layout avec Navbar et sections principales.
   Texte exemple d'identité de la micro-entreprise. */

import { Navbar } from "@/components/Navbar";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
      <section className="bg-apple-light-50 py-24 dark:bg-apple-dark-950">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-apple-dark-900 dark:text-apple-light-50">
            TECHUNIV
          </h1>
          <p className="mb-12 text-lg text-apple-gray-600 dark:text-apple-gray-400">
            Votre partenaire de confiance pour la transformation digitale et les solutions
            informatiques sur mesure.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/blog"
              className="rounded-full bg-apple-primary px-6 py-3 text-sm font-medium text-apple-primary-foreground transition-colors hover:bg-blue-700"
            >
              Découvrir le blog
            </Link>
            <Link
              href="/projets"
              className="rounded-full border border-apple-gray-300 px-6 py-3 text-sm font-medium transition-colors hover:border-apple-primary"
            >
              Voir les réalisations
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {[
          { href: "/mot-du-freelancer", title: "Mot du freelancer", description: "Le parcours, les ambitions et les convictions derrière TECHUNIV." },
          { href: "/recherche-et-developpement", title: "Recherche & développement", description: "Les pistes technologiques et expérimentations en cours." },
          { href: "/besoins-clients", title: "Présenter un projet", description: "Décrivez votre besoin pour préparer un accompagnement adapté." },
          { href: "/formation", title: "Se former", description: "Exprimez vos objectifs pour recevoir une proposition de formation." },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="rounded-2xl border border-apple-light-200 bg-white p-6 transition-shadow hover:shadow-lg dark:border-apple-dark-800 dark:bg-apple-dark-900">
            <h2 className="mb-2 text-xl font-semibold text-apple-dark-900 dark:text-apple-light-50">{item.title}</h2>
            <p className="text-apple-gray-600 dark:text-apple-gray-400">{item.description}</p>
          </Link>
        ))}
      </section>
      </main>
    </div>
  );
}