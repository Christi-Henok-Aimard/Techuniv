export const sampleBlogPosts = [
  {
    id: "linux-commandes",
    title: "Les 10 commandes Linux incontournables pour débutants",
    excerpt:
      "Découverte des commandes fondamentales pour démarrer avec le terminal Linux efficacement.",
    author: "Marie Dubois",
    date: "15 janvier 2026",
    readingTime: "6 min",
    content: [
      {
        heading: "Se repérer et gérer les fichiers",
        paragraphs: [
          "Le terminal Linux permet de naviguer et d’agir rapidement sur les fichiers. Commencez par pwd pour afficher le dossier courant, ls pour en lister le contenu et cd pour vous déplacer.",
          "Pour créer un dossier, utilisez mkdir. La commande touch crée un fichier vide, tandis que cp copie un fichier et mv le déplace ou le renomme. rm supprime un fichier : vérifiez toujours le chemin avant de valider cette commande.",
        ],
      },
      {
        heading: "Lire et rechercher",
        paragraphs: [
          "cat affiche le contenu d’un petit fichier. Pour les fichiers volumineux, préférez less, qui permet de parcourir le texte sans tout afficher d’un coup.",
          "grep recherche un motif dans un fichier. Associé à la sortie d’une autre commande avec le caractère |, il aide à filtrer rapidement des résultats.",
        ],
      },
      {
        heading: "Construire de bonnes habitudes",
        paragraphs: [
          "Les commandes comme man ou leur option --help affichent l’aide. Prenez l’habitude de vérifier les options et le répertoire courant avant une opération de suppression ou une commande exécutée avec des droits élevés.",
          "Entraînez-vous dans un dossier de test sans données importantes. Les commandes deviennent utiles lorsqu’on comprend précisément les chemins et les effets de chaque action.",
        ],
      },
    ],
  },
  {
    id: "react-vs-vue",
    title: "React vs Vue : quel framework choisir pour votre prochain projet ?",
    excerpt:
      "Comparaison détaillée des deux frameworks majeurs pour vous aider à décider.",
    author: "TECHUNIV",
    date: "20 décembre 2025",
    readingTime: "5 min",
    content: [
      {
        heading: "Deux approches pour construire des interfaces",
        paragraphs: [
          "React est une bibliothèque d’interface qui laisse une grande liberté de choix pour le routage, la gestion d’état et l’architecture. Vue propose une approche progressive avec des conventions intégrées et des composants à fichier unique.",
          "Les deux permettent de créer des applications performantes. Le bon choix dépend davantage de l’équipe, de l’écosystème requis et des contraintes du produit que d’un classement absolu.",
        ],
      },
      {
        heading: "Évaluer le contexte du projet",
        paragraphs: [
          "React est souvent pertinent lorsque l’équipe connaît déjà son écosystème, souhaite une grande flexibilité ou dépend de bibliothèques React spécifiques.",
          "Vue peut convenir à une équipe qui préfère des conventions cohérentes et une prise en main progressive. Dans les deux cas, vérifiez la maintenance des dépendances, les compétences disponibles et les besoins d’accessibilité.",
        ],
      },
      {
        heading: "Prendre une décision durable",
        paragraphs: [
          "Avant de choisir, réalisez un petit prototype avec les interactions principales, comparez l’expérience de développement et estimez le coût de maintenance. Documentez les raisons du choix pour faciliter l’évolution future du projet.",
        ],
      },
    ],
  },
  {
    id: "securiser-deploiements-vercel",
    title: "Sécuriser vos déploiements Vercel : bonnes pratiques",
    excerpt:
      "Guide complet pour sécuriser vos applications Next.js sur la plateforme Vercel.",
    author: "Jean Martin",
    date: "5 novembre 2025",
    readingTime: "7 min",
    content: [
      {
        heading: "Protéger les secrets",
        paragraphs: [
          "Les clés privées, jetons et mots de passe doivent rester dans des variables d’environnement côté serveur. Ne les préfixez pas avec NEXT_PUBLIC_, ne les écrivez pas dans le dépôt et ne les incluez pas dans les journaux.",
          "Séparez les environnements de développement, de prévisualisation et de production. Si une clé a été exposée, révoquez-la et créez-en une nouvelle.",
        ],
      },
      {
        heading: "Valider les entrées côté serveur",
        paragraphs: [
          "Les contrôles du navigateur améliorent l’expérience, mais ne remplacent pas la validation serveur. Vérifiez le format, la longueur et les valeurs permises de chaque champ avant tout accès à une base ou à un service externe.",
          "Limitez aussi la taille des requêtes, les tentatives répétées et les origines autorisées. Affichez à l’utilisateur un message compréhensible sans exposer de détails internes.",
        ],
      },
      {
        heading: "Vérifier avant et après le déploiement",
        paragraphs: [
          "Lancez les contrôles de lint, de types et le build de production avant de déployer. Dans Vercel, limitez les variables aux environnements nécessaires et vérifiez les journaux après un changement de configuration.",
          "Un déploiement sûr est un processus continu : mettez à jour les dépendances, surveillez les erreurs et revoyez régulièrement les autorisations des services connectés.",
        ],
      },
    ],
  },
] as const;
