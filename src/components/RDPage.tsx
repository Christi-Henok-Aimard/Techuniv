/* Page Recherche et Développement - TECHUNIV
   Texte exemple : sujets étudiés et pistes d'innovation.
   Espace pour présenter les expérimentations en cours.
   À mettre à jour régulièrement avec vos vraie recherche. */

export function RDSection({
  title,
  items,
}: {
  title: string;
  items: { title: string; description: string }[];
}) {
  return (
    <section className="py-24 bg-apple-light-50 dark:bg-apple-dark-950">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="mb-8 text-3xl font-bold text-apple-dark-900 dark:text-apple-light-50">
          {title}
        </h2>
        <div className="space-y-6">
          {items.map((item) => (
            <div key={item.title} className="p-6 bg-white dark:bg-apple-dark-900 rounded-xl">
              <h3 className="mb-2 text-lg font-medium text-apple-dark-900 dark:text-apple-light-50">
                {item.title}
              </h3>
              <p className="text-apple-gray-600 dark:text-apple-gray-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Exemples de sujets R&D */

export const sampleRDItems = [
  {
    title: "Intelligence artificielle générative",
    description: "Évaluer comment les modèles génératifs peuvent aider à produire des brouillons de documentation et à accélérer certaines tâches, sans exposer de données confidentielles.",
    question: "Comment garder des contenus vérifiables, utiles et relus par une personne ?",
    nextStep: "Comparer un flux avec validation humaine à une rédaction entièrement manuelle.",
  },
  {
    title: "Architecture sans serveur",
    description: "Comparer des fonctions serverless et des architectures web classiques pour choisir une solution simple à déployer, maintenir et faire évoluer.",
    question: "À partir de quel usage les coûts, les délais ou les limites changent-ils ?",
    nextStep: "Documenter un petit scénario de traitement et ses contraintes de déploiement.",
  },
  {
    title: "Progressive Web Apps",
    description: "Étudier les fonctions hors ligne et l'installation sur mobile afin d'améliorer l'accès aux services lorsque la connexion est limitée.",
    question: "Quelles fonctions restent réellement utiles sans réseau ?",
    nextStep: "Définir un parcours mobile hors ligne et tester la synchronisation au retour du réseau.",
  },
  {
    title: "Accessibilité et conception responsive",
    description: "Tester les parcours au clavier, les contrastes et les adaptations mobiles dès la conception des interfaces.",
    question: "Comment éviter que les améliorations visuelles dégradent l'usage au clavier ou sur petit écran ?",
    nextStep: "Établir une grille de vérification réutilisable sur les prochains prototypes.",
  },
];