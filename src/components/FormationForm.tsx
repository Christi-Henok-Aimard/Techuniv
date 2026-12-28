"use client";

import { FormEvent, useState } from "react";

const formats = ["Présentiel", "En ligne", "Hybride"] as const;
const levels = ["Débutant", "Intermédiaire", "Avancé"] as const;
const goals = [
  "Acquisition de nouvelles compétences",
  "Insertion professionnelle",
  "Reconversion professionnelle",
  "Développement d'une activité indépendante",
  "Perfectionnement professionnel",
  "Autres perspectives à préciser",
] as const;
const otherGoal = "Autres perspectives à préciser";

type SubmissionState = "idle" | "submitting" | "success" | "error";

export function FormationForm() {
  const [format, setFormat] = useState("");
  const [niveau, setNiveau] = useState("");
  const [objectifs, setObjectifs] = useState<string[]>([]);
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [message, setMessage] = useState("");

  function toggleGoal(goal: string, checked: boolean) {
    setObjectifs((current) =>
      checked ? [...current, goal] : current.filter((item) => item !== goal)
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!format || !niveau || objectifs.length === 0) {
      setSubmissionState("error");
      setMessage("Choisissez un format, un niveau et au moins une perspective.");
      return;
    }

    setSubmissionState("submitting");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      format,
      niveau,
      objectifs,
      perspectives: String(formData.get("perspectives") ?? ""),
      email: String(formData.get("email") ?? ""),
      entreprise: String(formData.get("entreprise") ?? ""),
      website: String(formData.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/formation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        error?: string;
        emailStatus?: "sent" | "not-configured" | "failed";
        notificationStatus?: "sent" | "not-configured" | "failed";
      };
      if (!response.ok) {
        throw new Error(result.error ?? "Impossible d’envoyer votre demande.");
      }

      form.reset();
      setFormat("");
      setNiveau("");
      setObjectifs([]);
      setSubmissionState("success");
      const proposalMessage =
        result.emailStatus === "sent"
          ? "Une première proposition vous a été envoyée."
          : result.emailStatus === "failed"
            ? "L’envoi de votre proposition a échoué."
            : "L’envoi de votre proposition n’est pas encore configuré.";
      const notificationMessage =
        result.notificationStatus === "sent"
          ? "L’équipe TECHUNIV a aussi reçu votre demande par e-mail."
          : result.notificationStatus === "failed"
            ? "L’alerte e-mail destinée à l’équipe n’a pas pu être envoyée."
            : "L’alerte e-mail destinée à l’équipe n’est pas encore configurée.";
      setMessage(`Votre demande est enregistrée. ${proposalMessage} ${notificationMessage}`);
    } catch (error) {
      setSubmissionState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Une erreur inattendue empêche l’envoi de votre demande."
      );
    }
  }

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="mb-3 text-3xl font-bold text-apple-dark-900 dark:text-apple-light-50">
          Quelle formation recherchez-vous ?
        </h1>
        <p className="mb-8 text-apple-gray-600 dark:text-apple-gray-400">
          Ces informations permettront de préparer un parcours adapté à votre niveau et à vos objectifs.
        </p>
        <form
          onSubmit={handleSubmit}
          className="grid gap-6 rounded-2xl border border-apple-light-200 bg-white p-5 shadow-sm dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8"
        >
          <fieldset>
            <legend className="form-label">Format d&apos;apprentissage</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {formats.map((item) => (
                <label key={item} className="choice-card">
                  <input type="radio" name="formatChoice" value={item} checked={format === item} onChange={() => setFormat(item)} required />
                  <span>{item === "Hybride" ? "Hybride : en ligne en semaine, présentiel le week-end ou les jours fériés" : item}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="form-label">Niveau actuel</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {levels.map((item) => (
                <label key={item} className="choice-card">
                  <input type="radio" name="levelChoice" value={item} checked={niveau === item} onChange={() => setNiveau(item)} required />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="form-label">Perspectives souhaitées (plusieurs choix possibles)</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {goals.map((goal) => (
                <label key={goal} className="choice-card">
                  <input type="checkbox" checked={objectifs.includes(goal)} onChange={(event) => toggleGoal(goal, event.target.checked)} />
                  <span>{goal}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="perspectives" className="form-label">
              Autre objectif ou précision{objectifs.includes(otherGoal) ? " (obligatoire)" : " (facultatif)"}
            </label>
            <textarea id="perspectives" name="perspectives" required={objectifs.includes(otherGoal)} maxLength={1000} rows={3} className="form-input" />
          </div>
          <div>
            <label htmlFor="trainingEmail" className="form-label">Adresse e-mail</label>
            <input id="trainingEmail" name="email" type="email" required maxLength={254} autoComplete="email" className="form-input" />
          </div>
          <div>
            <label htmlFor="trainingCompany" className="form-label">Entreprise (facultatif)</label>
            <input id="trainingCompany" name="entreprise" maxLength={120} autoComplete="organization" className="form-input" />
          </div>
          <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label htmlFor="trainingWebsite">Ne pas remplir ce champ</label>
            <input id="trainingWebsite" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button type="submit" disabled={submissionState === "submitting"} className="primary-button">
            {submissionState === "submitting" ? "Envoi en cours…" : "Envoyer ma demande"}
          </button>
          {message && (
            <p role={submissionState === "error" ? "alert" : "status"} className={submissionState === "error" ? "form-error" : "form-success"}>
              {message}
            </p>
          )}
        </form>
        <p className="mt-4 text-xs text-apple-gray-600 dark:text-apple-gray-400">
          Vos informations servent à préparer votre proposition de formation et à vous répondre.
        </p>
      </div>
    </section>
  );
}
