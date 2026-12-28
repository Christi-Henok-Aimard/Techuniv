/* Page d'accueil - TECHUNIV
   Texte exemple : identité de la micro-entreprise, présentation des services.
   À personnaliser avec vos véritables informations. */

import Link from "next/link";

export default function HomePage() {
  return (
    <section className="py-24 bg-apple-light-50 dark:bg-apple-dark-950">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h1 className="mb-6 text-4xl font-bold tracking-tight text-apple-dark-900 dark:text-apple-light-50">
          TECHUNIV
        </h1>
        <p className="mb-12 text-lg text-apple-gray-600 dark:text-apple-gray-400">
          Votre partenaire de confiance pour la transformation digitale et les solutions
          informatiques sur mesure.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/blog"
            className="flex items-center gap-2 rounded-full bg-apple-primary px-6 py-3 text-sm font-medium text-apple-primary-foreground hover:bg-opacity-90 transition-colors"
          >
            Blog
          </Link>
          <Link
            href="/projets"
            className="flex items-center gap-2 rounded-full border border-apple-gray-300 px-6 py-3 text-sm font-medium hover:border-apple-primary transition-colors"
          >
            Projets
          </Link>
        </div>
      </div>
    </section>
  );
}