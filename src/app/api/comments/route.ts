import {
  checkSubmissionRateLimit,
  getApprovedComments,
  insertRecord,
  isSameOrigin,
  isValidEmail,
  jsonError,
  requireVerifiedAccountResponse,
  readJsonObject,
  serviceErrorResponse,
  textValue,
} from "@/lib/server-services";
import { sendTeamNotification } from "@/lib/brevo";

const articleSlugPattern = /^[a-z0-9-]{1,64}$/;

export async function GET(request: Request) {
  const articleSlug = new URL(request.url).searchParams.get("article") ?? "";
  if (!articleSlugPattern.test(articleSlug)) {
    return jsonError("Article demandé invalide.", 400);
  }

  try {
    const comments = await getApprovedComments(articleSlug);
    return Response.json(
      { comments },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return serviceErrorResponse(error);
  }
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

  if (body.extraField) return jsonError("Le commentaire n’est pas valide.", 400);

  const articleSlug = textValue(body.articleSlug, 64);
  const authorName = textValue(body.authorName, 80);
  const email = textValue(body.email, 254);
  const comment = textValue(body.body, 2000);
  if (
    !articleSlug ||
    !articleSlugPattern.test(articleSlug) ||
    !authorName ||
    !email ||
    !isValidEmail(email) ||
    !comment ||
    comment.length < 3
  ) {
    return jsonError("Vérifiez votre nom, votre e-mail et le contenu du commentaire.", 400);
  }

  try {
    if (!(await checkSubmissionRateLimit(request, "comments", 5, 600))) {
      return jsonError("Trop de commentaires ont été envoyés. Réessayez plus tard.", 429);
    }
    await insertRecord("comments", {
      article_slug: articleSlug,
      author_name: authorName,
      email,
      body: comment,
      approved: false,
    });
    const notificationStatus = await sendTeamNotification(
      "Nouveau commentaire à modérer sur TECHUNIV",
      [
        "Un nouveau commentaire attend votre modération.",
        "",
        `Article : ${articleSlug}`,
        `Auteur : ${authorName}`,
        `E-mail : ${email}`,
        "",
        "Commentaire :",
        comment,
      ].join("\n"),
      email,
    );
    return Response.json(
      {
        ok: true,
        notificationStatus,
        message:
          notificationStatus === "sent"
            ? "Votre commentaire est enregistré et l’équipe TECHUNIV a été avertie. Il sera publié après modération."
            : notificationStatus === "failed"
              ? "Votre commentaire est enregistré et attend la modération, mais l’e-mail d’alerte n’a pas pu être envoyé."
              : "Votre commentaire est enregistré et attend la modération. L’e-mail d’alerte de l’équipe n’est pas encore configuré.",
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return serviceErrorResponse(error);
  }
}
