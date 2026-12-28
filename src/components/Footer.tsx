import Link from "next/link";

const linkGroups = [
  {
    title: "Découvrir",
    links: [
      { href: "/projets", label: "Nos projets" },
      { href: "/recherche-et-developpement", label: "Recherche & développement" },
      { href: "/mot-du-freelancer", label: "Mot du freelancer" },
      { href: "/blog", label: "Blog & conseils" },
    ],
  },
  {
    title: "Se lancer",
    links: [
      { href: "/besoins-clients", label: "Présenter un projet" },
      { href: "/formation", label: "Demander une formation" },
      { href: "/connexion", label: "Connexion" },
      { href: "/inscription", label: "Créer un compte" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-apple-light-200 bg-white dark:border-apple-dark-800 dark:bg-apple-dark-950">
      <div className="bg-gradient-to-b from-apple-light-50 to-white dark:from-apple-dark-900 dark:to-apple-dark-950">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] md:gap-12 md:py-16">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-xl font-bold tracking-tight text-apple-dark-900 dark:text-apple-light-50"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-apple-primary text-sm text-white shadow-sm">
                T
              </span>
              TECHUNIV
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
              Des solutions numériques utiles, un accompagnement concret et des formations
              pensées pour faire progresser vos projets.
            </p>
            <Link
              href="/besoins-clients"
              className="mt-5 inline-flex items-center rounded-lg bg-apple-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Parlons de votre projet
            </Link>
          </div>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-apple-dark-900 dark:text-apple-light-50">
                {group.title}
              </h2>
              <ul className="mt-4 grid gap-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-apple-gray-600 transition-colors hover:text-apple-primary dark:text-apple-gray-400 dark:hover:text-blue-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-apple-light-200 dark:border-apple-dark-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-apple-gray-500 dark:text-apple-gray-400 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
          <p>© TECHUNIV — Services numériques &amp; formation</p>
          <p>Conçu pour accompagner vos idées, de la réflexion à la réalisation.</p>
        </div>
      </div>
    </footer>
  );
}
