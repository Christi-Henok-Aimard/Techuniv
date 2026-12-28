/* Présentations des réalisations TECHUNIV et de leurs démonstrations vidéo. */

import { VideoPlayer } from "@/components/VideoPlayer";

type Project = {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  video: string;
  highlights: string[];
  outlook?: string;
};

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow duration-300 hover:shadow-2xl dark:bg-apple-dark-900">
      <VideoPlayer
        src={project.video}
        alt={`Démonstration de ${project.title}`}
        muted
        loop
        className="aspect-[16/9] w-full rounded-none"
      />
      <div className="p-6 sm:p-7">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-apple-primary">
          {project.category}
        </p>
        <h2 className="text-2xl font-bold text-apple-dark-900 dark:text-apple-light-50">
          {project.title}
        </h2>
        <p className="mt-2 text-base font-medium text-apple-gray-700 dark:text-apple-gray-300">
          {project.subtitle}
        </p>
        <p className="mt-4 leading-7 text-apple-gray-600 dark:text-apple-gray-400">
          {project.description}
        </p>
        <ul className="mt-5 space-y-2">
          {project.highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex gap-3 text-sm leading-6 text-apple-gray-700 dark:text-apple-gray-300"
            >
              <span aria-hidden="true" className="font-bold text-apple-primary">
                ✓
              </span>
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
        {project.outlook && (
          <div className="mt-6 rounded-xl bg-apple-light-100 p-4 dark:bg-apple-dark-800">
            <h3 className="text-sm font-semibold text-apple-dark-900 dark:text-apple-light-50">
              Piste d’évolution
            </h3>
            <p className="mt-2 text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
              {project.outlook}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

export const sampleProjects: Project[] = [
  {
    id: "pharmacie-de-garde",
    category: "Santé · Côte d’Ivoire",
    title: "Pharmacie de garde sur WhatsApp",
    subtitle: "Trouver une pharmacie de garde, sans installer d’application.",
    description:
      "La nuit, chercher une pharmacie ouverte peut vite devenir une source de stress. Ce service permet de lancer la recherche directement dans WhatsApp : l’utilisateur indique son quartier ou partage sa localisation pour trouver les pharmacies de garde à proximité. Les numéros d’urgence de Côte d’Ivoire sont également accessibles depuis le service.",
    video: "/videos/video_1.mp4",
    highlights: [
      "Une recherche à partir d’un quartier ou d’une position partagée.",
      "Un parcours dans WhatsApp, une application déjà familière à de nombreux utilisateurs.",
      "Un accès aux numéros d’urgence utiles en Côte d’Ivoire.",
    ],
    outlook:
      "Une API est envisagée pour permettre à des développeurs, chercheurs et acteurs publics de créer d’autres services. À plus long terme, des données agrégées et protégées pourraient aider à étudier les besoins géographiques et l’accès aux pharmacies de garde.",
  },
  {
    id: "mybiblio",
    category: "Lecture · Application mobile",
    title: "MyBiblio",
    subtitle: "Une bibliothèque personnelle pour suivre et partager ses lectures.",
    description:
      "MyBiblio aide les lecteurs à organiser leurs livres. Une photo de couverture permet d’ajouter un ouvrage à sa bibliothèque, puis de noter sa lecture, de garder en mémoire la page où l’on s’est arrêté et de personnaliser son étagère. L’application permet aussi de découvrir les lectures d’autres personnes.",
    video: "/videos/video_2.mp4",
    highlights: [
      "Ajouter un livre en photographiant sa couverture.",
      "Noter un livre et retrouver sa page de lecture.",
      "Personnaliser sa bibliothèque et découvrir les livres des autres.",
    ],
  },
];
