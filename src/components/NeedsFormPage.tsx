"use client";

import { FormEvent, useState } from "react";

type SubmissionState = "idle" | "submitting" | "success" | "error";

const projectGoals = [
  "Créer ou moderniser un site web",
  "Développer une application ou plateforme",
  "Automatiser une tâche ou un processus",
  "Mieux exploiter ou visualiser des données",
  "Améliorer la sécurité ou la performance",
  "Être accompagné ou formé",
  "Autre besoin",
] as const;

export function ClientNeedsForm() {
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmissionState("submitting");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const description = String(formData.get("description") ?? "").trim();
    const selectedGoals = formData.getAll("projectGoals").map(String);
    const expectedOutcome = String(formData.get("expectedOutcome") ?? "").trim();
    const detailedDescription = [
      description,
      selectedGoals.length
        ? `Objectifs du projet :\n- ${selectedGoals.join("\n- ")}`
        : "",
      expectedOutcome ? `Résultat souhaité :\n${expectedOutcome}` : "",
    ].filter(Boolean).join("\n\n");
    const payload = {
      ...Object.fromEntries(formData.entries()),
      description: detailedDescription,
    };

    try {
      const response = await fetch("/api/client-needs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        error?: string;
        notificationStatus?: "sent" | "not-configured" | "failed";
      };
      if (!response.ok) {
        throw new Error(result.error ?? "Impossible d’envoyer votre demande.");
      }

      form.reset();
      setSubmissionState("success");
      setMessage(
        result.notificationStatus === "sent"
          ? "Votre demande est enregistrée. L’équipe TECHUNIV a reçu une alerte et pourra vous recontacter."
          : result.notificationStatus === "failed"
            ? "Votre demande est enregistrée, mais l’alerte e-mail de l’équipe n’a pas pu être envoyée. TECHUNIV devra consulter Supabase."
            : "Votre demande est enregistrée, mais l’alerte e-mail de l’équipe n’est pas encore configurée."
      );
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
          Discutons de votre projet
        </h1>
        <p className="mb-8 text-apple-gray-600 dark:text-apple-gray-400">
          Décrivez votre besoin pour que TECHUNIV puisse préparer une première proposition adaptée.
        </p>
        <form
          onSubmit={handleSubmit}
          className="grid gap-5 rounded-2xl border border-apple-light-200 bg-white p-5 shadow-sm dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8"
        >
          <div>
            <label htmlFor="company" className="form-label">Entreprise ou organisation</label>
            <input id="company" name="company" required maxLength={120} autoComplete="organization" className="form-input" />
          </div>
          <div>
            <label htmlFor="contactEmail" className="form-label">Adresse e-mail de contact</label>
            <input id="contactEmail" name="contactEmail" type="email" required maxLength={254} autoComplete="email" className="form-input" />
          </div>
          <div>
            <label htmlFor="projectName" className="form-label">Nom du projet</label>
            <input id="projectName" name="projectName" required maxLength={120} className="form-input" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="budgetMin" className="form-label">Budget minimum (facultatif)</label>
              <input id="budgetMin" name="budgetMin" type="number" min="0" step="1" inputMode="decimal" className="form-input" />
            </div>
            <div>
              <label htmlFor="budgetMax" className="form-label">Budget maximum (facultatif)</label>
              <input id="budgetMax" name="budgetMax" type="number" min="0" step="1" inputMode="decimal" className="form-input" />
            </div>
          </div>
          <div>
            <label htmlFor="delay" className="form-label">Délai souhaité</label>
            <input id="delay" name="delay" required maxLength={120} placeholder="Ex. : dans les trois prochains mois" className="form-input" />
          </div>
          <div>
            <label htmlFor="description" className="form-label">Description du besoin</label>
            <textarea id="description" name="description" required minLength={20} maxLength={3200} rows={5} className="form-input" placeholder="Quelle difficulté rencontrez-vous ? Qui utilisera la solution ? Qu'avez-vous déjà essayé ?" />
          </div>
          <fieldset>
            <legend className="form-label">Quels résultats ou accompagnements recherchez-vous ? (facultatif, plusieurs choix possibles)</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {projectGoals.map((goal) => (
                <label key={goal} className="choice-card">
                  <input type="checkbox" name="projectGoals" value={goal} />
                  <span>{goal}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="expectedOutcome" className="form-label">À quoi ressemblerait un projet réussi pour vous ? (facultatif)</label>
            <textarea id="expectedOutcome" name="expectedOutcome" maxLength={1000} rows={3} className="form-input" placeholder="Ex. gagner du temps, mieux suivre les clients, vendre en ligne, former mon équipe…" />
          </div>
          <div>
            <label htmlFor="constraints" className="form-label">Contraintes techniques (facultatif)</label>
            <textarea id="constraints" name="constraints" maxLength={2000} rows={3} className="form-input" />
          </div>
          <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label htmlFor="website">Ne pas remplir ce champ</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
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
          Les informations saisies servent uniquement à étudier votre demande et à vous recontacter.
        </p>
      </div>
    </section>
  );
}
