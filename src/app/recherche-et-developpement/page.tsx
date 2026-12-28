import { FlaskConical, Lightbulb, ShieldCheck } from "lucide-react";
import { sampleRDItems } from "@/components/RDPage";
import { Navbar } from "@/components/Navbar";

const approach = [
  {
    icon: Lightbulb,
    title: "Poser une question utile",
    description: "Partir d'un besoin concret plutôt que d'adopter une technologie pour sa nouveauté.",
  },
  {
    icon: FlaskConical,
    title: "Tester à petite échelle",
    description: "Réaliser un prototype limité, comparer des options et observer les contraintes réelles.",
  },
  {
    icon: ShieldCheck,
    title: "Partager les enseignements",
    description: "Documenter les résultats, les limites, la sécurité, l'accessibilité et les coûts.",
  },
];

export default function RDPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="bg-apple-light-50 px-4 py-16 dark:bg-apple-dark-950 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-apple-primary">
              Explorer · tester · apprendre
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-apple-dark-900 dark:text-apple-light-50 sm:text-5xl">
              La recherche et développement chez TECHUNIV
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-apple-gray-600 dark:text-apple-gray-400">
              Cet espace explique comment nous explorons des idées avant de les proposer
              dans un projet : comprendre un problème, tester une piste, puis partager
              ce qui fonctionne et ce qui reste à améliorer.
            </p>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {approach.map(({ icon: Icon, title, description }, index) => (
                <article
                  key={title}
                  className="rounded-2xl border border-apple-light-200 bg-white p-6 shadow-sm dark:border-apple-dark-800 dark:bg-apple-dark-900"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-apple-primary dark:bg-blue-950/60 dark:text-blue-300">
                    <Icon aria-hidden="true" size={21} />
                  </div>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-apple-gray-500">
                    Étape 0{index + 1}
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-apple-dark-900 dark:text-apple-light-50">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 dark:bg-apple-dark-950 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-apple-primary">
                  Carnet d&apos;exploration
                </p>
                <h2 className="mt-3 text-3xl font-bold text-apple-dark-900 dark:text-apple-light-50">
                  Les pistes que nous souhaitons étudier
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
                Ces sujets sont des pistes à explorer, pas des résultats déjà validés.
                Les prototypes et conclusions seront ajoutés au fur et à mesure.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {sampleRDItems.map((item) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-apple-light-200 bg-white p-6 transition-shadow hover:shadow-lg dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-7"
                >
                  <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-apple-primary dark:bg-blue-950/60 dark:text-blue-300">
                    Piste à documenter
                  </span>
                  <h3 className="mt-4 text-xl font-semibold text-apple-dark-900 dark:text-apple-light-50">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-7 text-apple-gray-600 dark:text-apple-gray-400">
                    {item.description}
                  </p>
                  <div className="mt-5 grid gap-4 border-t border-apple-light-200 pt-4 dark:border-apple-dark-800 sm:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-apple-gray-500">
                        Question étudiée
                      </h4>
                      <p className="mt-2 text-sm leading-6 text-apple-dark-900 dark:text-apple-light-50">
                        {item.question}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-apple-gray-500">
                        Prochaine étape envisagée
                      </h4>
                      <p className="mt-2 text-sm leading-6 text-apple-dark-900 dark:text-apple-light-50">
                        {item.nextStep}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
