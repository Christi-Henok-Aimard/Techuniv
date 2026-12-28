import {
  checkSubmissionRateLimit,
  insertRecord,
  isSameOrigin,
  jsonError,
  optionalText,
  requireVerifiedAccountResponse,
  readJsonObject,
  serviceErrorResponse,
  textValue,
  isValidEmail,
} from "@/lib/server-services";
import { sendTeamNotification } from "@/lib/brevo";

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

  const company = textValue(body.company, 120);
  const contactEmail = textValue(body.contactEmail, 254);
  const projectName = textValue(body.projectName, 120);
  const delay = textValue(body.delay, 120);
  const description = textValue(body.description, 5000);
  const constraints = optionalText(body.constraints, 2000);
  const budgetMin = optionalText(body.budgetMin, 30);
  const budgetMax = optionalText(body.budgetMax, 30);

  if (
    !company ||
    !contactEmail ||
    !isValidEmail(contactEmail) ||
    !projectName ||
    !delay ||
    !description ||
    description.length < 20 ||
    constraints === null ||
    budgetMin === null ||
    budgetMax === null
  ) {
    return jsonError("Vérifiez les champs obligatoires et leur longueur.", 400);
  }

  const minValue = budgetMin ? Number(budgetMin) : null;
  const maxValue = budgetMax ? Number(budgetMax) : null;
  if (
    (minValue !== null &&
      (!Number.isFinite(minValue) || minValue < 0 || minValue > 999999999999.99)) ||
    (maxValue !== null &&
      (!Number.isFinite(maxValue) || maxValue < 0 || maxValue > 999999999999.99)) ||
    (minValue !== null && maxValue !== null && minValue > maxValue)
  ) {
    return jsonError("La fourchette de budget n’est pas valide.", 400);
  }

  try {
    if (!(await checkSubmissionRateLimit(request, "client-needs", 5, 3600))) {
      return jsonError("Trop de demandes ont été envoyées. Réessayez plus tard.", 429);
    }
    await insertRecord("client_needs", {
      company,
      contact_email: contactEmail,
      project_name: projectName,
      budget_min: minValue,
      budget_max: maxValue,
      delay,
      description,
      constraints,
    });
    const notificationStatus = await sendTeamNotification(
      "Nouvelle demande de projet TECHUNIV",
      [
        "Une nouvelle demande de projet a été enregistrée.",
        "",
        `Entreprise : ${company}`,
        `Projet : ${projectName}`,
        `E-mail de contact : ${contactEmail}`,
        `Budget minimum : ${minValue ?? "Non précisé"}`,
        `Budget maximum : ${maxValue ?? "Non précisé"}`,
        `Délai souhaité : ${delay}`,
        "",
        "Description :",
        description,
        "",
        "Contraintes techniques :",
        constraints || "Non précisées",
      ].join("\n"),
      contactEmail,
    );
    return Response.json(
      { ok: true, notificationStatus },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return serviceErrorResponse(error);
  }
}
