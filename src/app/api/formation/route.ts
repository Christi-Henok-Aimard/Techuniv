import {
  checkSubmissionRateLimit,
  insertRecord,
  isSameOrigin,
  isValidEmail,
  jsonError,
  optionalText,
  requireVerifiedAccountResponse,
  readJsonObject,
  serviceErrorResponse,
  textValue,
} from "@/lib/server-services";
import { sendBrevoMessage, sendTeamNotification } from "@/lib/brevo";

const formats = new Set(["Présentiel", "En ligne", "Hybride"]);
const levels = new Set(["Débutant", "Intermédiaire", "Avancé"]);
const goals = new Set([
  "Acquisition de nouvelles compétences",
  "Insertion professionnelle",
  "Reconversion professionnelle",
  "Développement d'une activité indépendante",
  "Perfectionnement professionnel",
  "Autres perspectives à préciser",
]);

const goalRecommendations: Record<string, string> = {
  "Acquisition de nouvelles compétences":
    "ateliers guidés pour acquérir puis mettre en pratique les compétences visées",
  "Insertion professionnelle":
    "réalisation d’un projet de portfolio et préparation à la présentation des compétences",
  "Reconversion professionnelle":
    "progression par étapes, projet de synthèse et feuille de route de reconversion",
  "Développement d'une activité indépendante":
    "cadrage d’une offre, réalisation d’un projet client et bases de chiffrage",
  "Perfectionnement professionnel":
    "ateliers avancés ciblés sur la qualité, la sécurité et la performance",
  "Autres perspectives à préciser":
    "séquence à définir à partir des précisions communiquées",
};

function createProposal(format: string, niveau: string, objectifs: string[], details: string) {
  const modules =
    niveau === "Débutant"
      ? "Bases et environnement de travail\nExercices guidés et premier mini-projet"
      : niveau === "Intermédiaire"
        ? "Consolidation des fondamentaux\nAteliers pratiques autour d’un projet"
        : "Architecture et bonnes pratiques avancées\nProjet de synthèse et revue technique";

  return [
    "Bonjour,",
    "",
    "Merci pour votre intérêt pour les formations TECHUNIV.",
    `Votre demande : format ${format}, niveau ${niveau}.`,
    "Axes proposés selon vos objectifs :",
    ...objectifs.map((goal) => `- ${goal} : ${goalRecommendations[goal]}.`),
    "",
    "Première trame de parcours à adapter après échange :",
    modules,
    `Organisation envisagée : ${format}.`,
    details ? `Précisions communiquées : ${details}` : "",
    "",
    "Cette première trame est indicative. Nous vous contacterons pour préciser le programme, les dates et le devis.",
    "",
    "TECHUNIV",
  ]
    .filter(Boolean)
    .join("\n");
}

async function sendProposal(email: string, format: string, niveau: string, objectifs: string[], details: string) {
  const replyToEmail = process.env.BREVO_REPLY_TO_EMAIL;
  const textContent = createProposal(format, niveau, objectifs, details);

  return sendBrevoMessage({
    to: email,
    subject: "Votre première proposition de formation TECHUNIV",
    textContent,
    replyTo: replyToEmail,
  });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonError("Origine de la demande refusée.", 403);
  }

  const accountResponse = await requireVerifiedAccountResponse();
  if (accountResponse) return accountResponse;

  const parsed = await readJsonObject(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.data;

  if (body.website) return jsonError("La demande n’est pas valide.", 400);

  const format = textValue(body.format, 30);
  const niveau = textValue(body.niveau, 30);
  const email = textValue(body.email, 254);
  const entreprise = optionalText(body.entreprise, 120);
  const perspectives = optionalText(body.perspectives, 1000);
  if (
    !format ||
    !formats.has(format) ||
    !niveau ||
    !levels.has(niveau) ||
    !email ||
    !isValidEmail(email) ||
    entreprise === null ||
    perspectives === null ||
    !Array.isArray(body.objectifs) ||
    body.objectifs.length === 0 ||
    body.objectifs.length > goals.size ||
    !body.objectifs.every(
      (item): item is string => typeof item === "string" && goals.has(item)
    )
  ) {
    return jsonError("Vérifiez le format, le niveau, les objectifs et l’adresse e-mail.", 400);
  }
  if (
    body.objectifs.includes("Autres perspectives à préciser") &&
    !perspectives
  ) {
    return jsonError("Précisez votre autre perspective de formation.", 400);
  }

  const objectifs = [...new Set(body.objectifs)];
  try {
    if (!(await checkSubmissionRateLimit(request, "formation", 5, 3600))) {
      return jsonError("Trop de demandes ont été envoyées. Réessayez plus tard.", 429);
    }
    await insertRecord("formation_requests", {
      format,
      niveau,
      objectifs,
      perspectives,
      email,
      entreprise,
    });
  } catch (error) {
    return serviceErrorResponse(error);
  }

  const [emailStatus, notificationStatus] = await Promise.all([
    sendProposal(email, format, niveau, objectifs, perspectives),
    sendTeamNotification(
      "Nouvelle demande de formation TECHUNIV",
      [
        "Une nouvelle demande de formation a été enregistrée.",
        "",
        `E-mail du candidat : ${email}`,
        `Entreprise : ${entreprise || "Non précisée"}`,
        `Format : ${format}`,
        `Niveau : ${niveau}`,
        `Objectifs : ${objectifs.join(", ")}`,
        "",
        "Précisions :",
        perspectives || "Aucune précision fournie",
      ].join("\n"),
      email,
    ),
  ]);

  return Response.json(
    { ok: true, emailStatus, notificationStatus },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
