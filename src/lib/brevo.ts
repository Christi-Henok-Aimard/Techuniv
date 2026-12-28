import "server-only";

export type EmailDeliveryStatus = "sent" | "not-configured" | "failed";

type BrevoMessage = {
  to: string;
  subject: string;
  textContent: string;
  replyTo?: string;
};

function getFetchFailureDetails(error: unknown) {
  if (!(error instanceof Error)) return "UnknownError";
  const cause = error.cause;
  const causeName =
    cause && typeof cause === "object" && "name" in cause && typeof cause.name === "string"
      ? cause.name
      : undefined;
  const causeCode =
    cause && typeof cause === "object" && "code" in cause && typeof cause.code === "string"
      ? cause.code
      : undefined;
  const causeDetails = [
    causeName,
    causeCode,
  ]
    .filter(Boolean)
    .join(" ");
  return causeDetails ? `${error.name}; cause ${causeDetails}` : error.name;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendBrevoMessage({
  to,
  subject,
  textContent,
  replyTo,
}: BrevoMessage): Promise<EmailDeliveryStatus> {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_FROM_EMAIL;
  if (!apiKey || !senderEmail) return "not-configured";

  let response: Response;
  try {
    response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: "TECHUNIV" },
        to: [{ email: to }],
        ...(replyTo ? { replyTo: { email: replyTo, name: "TECHUNIV" } } : {}),
        subject,
        textContent,
        htmlContent: `<html><body><pre style="font-family: Arial, sans-serif; white-space: pre-wrap;">${escapeHtml(textContent)}</pre></body></html>`,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
  } catch (error) {
    console.error(`Brevo email request failed (${getFetchFailureDetails(error)}).`);
    return "failed";
  }

  if (!response.ok) {
    console.error(`Brevo email request failed: HTTP ${response.status}`);
    return "failed";
  }
  return "sent";
}

export async function sendTeamNotification(
  subject: string,
  textContent: string,
  replyTo: string,
): Promise<EmailDeliveryStatus> {
  const recipient = process.env.TECHUNIV_NOTIFICATION_EMAIL;
  if (!recipient) return "not-configured";
  return sendBrevoMessage({ to: recipient, subject, textContent, replyTo });
}
