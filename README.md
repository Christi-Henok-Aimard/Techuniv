# TECHUNIV

Prototype TECHUNIV réalisé dans le cadre d'un test de recrutement : présentation de projets numériques, prise de contact et demandes de formation.

## Technologies

- Next.js App Router et React
- TypeScript pour les composants et les routes serveur
- Tailwind CSS 4 pour le design responsive
- Supabase (PostgreSQL et Data API) pour les demandes et commentaires
- Brevo Transactional Email API pour l'envoi des propositions de formation
- Vercel pour l'hébergement prévu

## Fonctionnalités présentes

- Pages d'accueil, blog, projets, mot du freelancer et recherche-développement.
- Navigation responsive avec onglet actif visible, bascule du thème clair/sombre et pied de page organisé par rubriques.
- Démonstrations vidéo muettes qui démarrent dans la zone visible, se mettent en pause hors écran et gardent les contrôles manuels.
- Formulaires de projet et de formation réservés aux comptes connectés avec adresse e-mail confirmée ; les visiteurs non connectés peuvent consulter le site.
- Commentaires envoyés en attente de modération ; seuls les commentaires approuvés sont publiés.
- Proposition de parcours de formation personnalisée envoyée par e-mail lorsque Brevo est configuré.
- Comptes visiteurs avec confirmation d’adresse e-mail, connexion, déconnexion et récupération de mot de passe via Supabase Auth.

Le contenu éditorial du blog, le mot du freelancer et les sujets R&D sont des exemples préparés pour ce test de recrutement. Les deux démonstrations vidéo présentent des projets sur lesquels le candidat indique avoir travaillé : `public/videos/video_1.mp4` (pharmacie de garde sur WhatsApp) et `public/videos/video_2.mp4` (MyBiblio). Aucune interface d'administration n'est incluse.

## Portée réelle et éléments à finaliser

- Le blog est alimenté par des données statiques dans le code, pas par un CMS. Ses articles, signatures, dates et le mot du freelancer sont des exemples de démonstration propres au test de recrutement.
- Les sujets R&D sont présentés comme des pistes à étudier ; ils ne prétendent pas être des expérimentations ou résultats déjà validés.
- L'e-mail de formation est une première trame générée par règles à partir du niveau et des objectifs. Dans le cadre du test, elle illustre une proposition initiale à personnaliser lors d'un échange ; ce n'est pas un devis ni un programme validé par un formateur.
- Les commentaires sont stockés en attente de modération. Leur approbation se fait directement dans Supabase ; il n'existe pas d'interface d'administration.
- La persistance et les notifications nécessitent un projet Supabase configuré avec le schéma indiqué ci-dessous ainsi que des identifiants Brevo valides. Une notification e-mail en échec ne supprime pas la demande enregistrée.
- Les vidéos des projets sont présentes dans le dépôt. Le navigateur peut bloquer l'autoplay ; les commandes manuelles restent disponibles.

## Prérequis

- Node.js compatible avec la version installée de Next.js
- pnpm (le dépôt contient `pnpm-lock.yaml`)
- Un projet Supabase
- Pour les e-mails, un compte Brevo et un expéditeur vérifié.

## Installation locale

```powershell
pnpm install
Copy-Item .env.example .env.local
```

Renseignez ensuite les variables dans `.env.local` :

| Variable | Usage |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé publiable utilisée pour Supabase Auth ; elle ne donne aucun accès direct aux tables privées. L’ancien nom `NEXT_PUBLIC_SUPABASE_ANON_KEY` reste accepté localement. |
| `SUPABASE_SECRET_KEY` | Clé secrète Supabase utilisée uniquement par les routes serveur. Ne jamais la préfixer par `NEXT_PUBLIC_`. |
| `BREVO_API_KEY` | Clé API Brevo, conservée uniquement côté serveur |
| `BREVO_FROM_EMAIL` | Adresse expéditeur enregistrée et vérifiée dans Brevo |
| `BREVO_REPLY_TO_EMAIL` | Adresse qui recevra les réponses envoyées par les candidats à la proposition de formation |
| `TECHUNIV_NOTIFICATION_EMAIL` | Boîte interne qui reçoit les commentaires, demandes projet et demandes de formation (exemple : `techunivcompany@gmail.com`) |

Le fichier `.env.local` est exclu de Git. Ne copiez jamais les clés secrètes dans le code, les captures d'écran ou les variables `NEXT_PUBLIC_*`.

Le forfait gratuit Brevo inclut jusqu'à 300 envois par jour. Un expéditeur Gmail peut être vérifié, mais Brevo peut réécrire le domaine d'expédition avec un domaine géré par Brevo tant qu'un domaine personnalisé n'est pas authentifié. L'adresse de réponse peut rester l'adresse Gmail TECHUNIV. Consultez les [tarifs Brevo](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans) et les [règles d'expéditeur](https://help.brevo.com/hc/en-us/articles/14925263522578-Comply-with-Gmail-Yahoo-and-Microsoft-s-requirements-for-email-senders).

## Base Supabase

Le schéma attendu est décrit dans [`supabase/schema.sql`](./supabase/schema.sql). Il définit les tables `client_needs`, `formation_requests` et `comments`, active RLS, et ne donne pas d'accès direct aux rôles `anon` et `authenticated`. Les routes serveur utilisent la clé secrète pour insérer les demandes et lire uniquement les commentaires approuvés.

Vérifiez les noms et types des colonnes existantes avant d'exécuter ce SQL dans le projet Supabase. Si les tables ont déjà été créées avec d'autres colonnes ou politiques, adaptez le schéma au lieu de lancer aveuglément une migration sur la base de production.

## Lancer et vérifier

```powershell
pnpm dev
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

Ouvrez l’adresse locale affichée par `pnpm dev` (Next.js peut choisir le port 3001 si le port 3000 est occupé). Sans `SUPABASE_SECRET_KEY`, les API renvoient une erreur de configuration explicite et ne prétendent pas avoir enregistré les demandes. Sans `BREVO_API_KEY` ou `BREVO_FROM_EMAIL`, les demandes sont enregistrées, mais les alertes et la proposition de formation ne sont pas envoyées ; les formulaires l'indiquent.

## API serveur

- `POST /api/client-needs` : exige un compte dont l'adresse e-mail est confirmée, puis valide et enregistre une demande client dans `client_needs`.
- `POST /api/formation` : exige un compte dont l'adresse e-mail est confirmée, enregistre la demande dans `formation_requests`, envoie au candidat une première proposition et notifie l'équipe si Brevo est configuré.
- `GET /api/comments?article=<identifiant>` : renvoie les commentaires approuvés.
- `POST /api/comments` : exige un compte dont l'adresse e-mail est confirmée, enregistre un commentaire non approuvé dans `comments` et avertit l'équipe.

Les routes refusent les origines navigateur étrangères, limitent le corps des requêtes, valident les champs et appliquent un quota par adresse IP à l'aide de la fonction SQL avant d'accéder aux tables. Les commentaires exigent une modération manuelle via Supabase avant publication. La table de quotas conserve un hash, jamais l'adresse IP elle-même.

Après l'enregistrement réussi, Brevo envoie l'alerte des commentaires, demandes projet et demandes de formation à `TECHUNIV_NOTIFICATION_EMAIL` (pour ce projet : `techunivcompany@gmail.com`). Le champ « Répondre » de ces alertes est dirigé vers l'adresse communiquée par le demandeur afin que TECHUNIV puisse lui répondre directement. En cas d'échec d'envoi, la demande reste enregistrée dans Supabase et le formulaire le signale. Pour une formation, le candidat reçoit séparément sa première proposition par e-mail ; `BREVO_REPLY_TO_EMAIL` indique l'adresse TECHUNIV à laquelle il peut répondre.

## Comptes visiteurs

L'inscription, la confirmation par lien, la connexion, la déconnexion et la réinitialisation du mot de passe utilisent Supabase Auth. Les modèles **Confirm signup** et **Reset password** doivent utiliser `{{ .TokenHash }}` avec `/auth/callback` (`type=email` pour la confirmation et `type=recovery` pour la récupération). Le callback vérifie le jeton côté serveur et redirige vers la destination de même origine demandée ; contrairement au flux PKCE basé sur `{{ .ConfirmationURL }}`, il fonctionne aussi si le lien est ouvert dans un autre navigateur ou appareil. Les sessions sont conservées dans des cookies gérés par `@supabase/ssr`. Activez **Confirm email** dans Supabase Auth et autorisez les redirections utilisées en production et en développement, par exemple `http://127.0.0.1:3001/auth/callback`.

Utilisez ces liens dans les modèles Supabase :

```html
<!-- Confirm signup -->
<a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&amp;type=email&amp;redirect_to={{ .RedirectTo }}">Confirmer mon adresse e-mail</a>

<!-- Reset password -->
<a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&amp;type=recovery&amp;redirect_to={{ .RedirectTo }}">Réinitialiser mon mot de passe</a>
```

Attention : pour les projets Supabase gratuits créés à partir du 3 juin 2026, les modèles d'e-mail ne sont pas modifiables avec le service d'e-mail intégré. Il faut configurer un SMTP personnalisé ou un Send Email Hook. La clé API Brevo utilisée pour les e-mails du site ne configure pas à elle seule les e-mails Supabase Auth ; le SMTP Brevo doit être configuré séparément dans Supabase. Les visiteurs peuvent lire les pages sans compte ; un compte confirmé est nécessaire pour commenter ou envoyer les formulaires.

## Démonstrations vidéo

Les démonstrations sont servies depuis `public/videos/video_1.mp4` et `public/videos/video_2.mp4`. Le lecteur tente de lancer la vidéo muette quand au moins un quart de celle-ci entre dans la zone visible, puis la met en pause en quittant l'écran. Les contrôles restent disponibles ; si le navigateur respecte une préférence de réduction des animations, il ne lance pas automatiquement la lecture.

## Déploiement

Le dépôt GitHub est relié au projet Vercel `techuniv`. Le frontend Next.js et ses routes API sont déployés ensemble ; Supabase reste l'hébergeur de PostgreSQL et de l'authentification.

- Configurez les sept variables listées dans `.env.example` dans les variables d'environnement Vercel. Les clés serveur doivent rester sensibles et ne jamais utiliser le préfixe `NEXT_PUBLIC_`.
- Réservez les clés de production à l'environnement **Production**. Pour les déploiements Preview, utilisez un projet Supabase de test et ses propres clés, afin que les aperçus ne modifient pas les données réelles.
- Après le premier déploiement, configurez dans Supabase Auth l'URL du site de production et autorisez son URL `/auth/callback` dans les redirections. Configurez les modèles **Confirm signup** et **Reset password** avec les liens `TokenHash` ci-dessus, ainsi que le SMTP Supabase ; la clé Brevo du site ne configure pas le SMTP de Supabase Auth.
- Vérifiez le schéma et les permissions RLS dans le projet Supabase choisi avant d'y enregistrer des demandes réelles. Ne relancez pas aveuglément une migration sur une base contenant déjà des données.
- Vérifiez l'inscription, la connexion, les formulaires, les e-mails et l'expérience mobile sur le domaine de production. Les modifications des variables `NEXT_PUBLIC_*` nécessitent un nouveau build.

Une fois l'intégration GitHub active, les nouveaux commits sur `main` déclenchent un déploiement de production ; les autres branches servent aux aperçus si leurs variables Preview sont configurées.
