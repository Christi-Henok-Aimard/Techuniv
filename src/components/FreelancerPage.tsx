/* Page Mot du freelancer - TECHUNIV
   Texte exemple : expériences, réflexions et ambitions du freelancer.
   Espace éditorial personnel pour partager le parcours professionnel.
   À personnaliser avec votre histoire vraie. */

export function FreelancerIntro() {
  return (
    <article className="prose max-w-none text-apple-dark-900 dark:text-apple-light-50">
      <h2 className="mb-6 text-2xl font-bold tracking-tight border-b pb-4 border-apple-light-200 dark:border-apple-dark-800">
        Mon parcours
      </h2>
      <p className="mb-4">
        Fort de plusieurs années d&apos;expérience dans le développement web et les solutions
        numériques, j&apos;ai créé TECHUNIV pour accompagner les entreprises et les particuliers
        dans leur transformation digitale.
      </p>
      <p className="mb-4">
        Chaque projet est une nouvelle aventure, un défi technique à relever et une
        opportunité d&apos;apprendre. J&apos;aime particulièrement les problèmes complexes qui
        nécessitent à la fois créativité et expertise technique.
      </p>
      <p className="mb-4">
        Mes ambitions pour TECHUNIV sont de continuer à proposer des solutions innovantes,
        de partager des connaissances via ce blog, et d&apos;aider toujours plus de gens à
        atteindre leurs objectifs technologiques.
      </p>
      <blockquote className="mt-8 pt-8 border-t border-apple-light-200 dark:border-apple-dark-800">
        <p className="italic text-apple-gray-600 dark:text-apple-gray-400">
          &quot;Le numérique ne s&apos;arrête jamais d&apos;évoluer, et nous ne devrions jamais cesser d&apos;apprendre.&quot;
        </p>
      </blockquote>
    </article>
  );
}