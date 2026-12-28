"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot" | "reset";

const headings: Record<AuthMode, string> = {
  login: "Connexion à TECHUNIV",
  signup: "Créer votre compte",
  forgot: "Mot de passe oublié",
  reset: "Choisir un nouveau mot de passe",
};

type AuthErrorMetadata = Error & {
  status?: unknown;
  code?: unknown;
  cause?: unknown;
};

function getAuthErrorStatus(error: unknown) {
  if (error instanceof Error && "status" in error && typeof error.status === "number") {
    return error.status;
  }
  return undefined;
}

function getAuthErrorCode(error: unknown) {
  if (error instanceof Error && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return undefined;
}

function getSafeAuthErrorMessage(error: Error) {
  return error.message
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[adresse masquée]")
    .replace(/\b(?:sb_(?:publishable|secret)_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/g, "[clé masquée]")
    .slice(0, 240);
}

function logAuthFailure(operation: string, error: unknown) {
  const authError = error instanceof Error ? (error as AuthErrorMetadata) : undefined;
  const cause = authError?.cause instanceof Error
    ? (authError.cause as AuthErrorMetadata)
    : undefined;

  const details = [
    authError?.name ?? "UnknownError",
    typeof authError?.status === "number" ? `HTTP ${authError.status}` : undefined,
    typeof authError?.code === "string" ? `code ${authError.code}` : undefined,
    authError ? getSafeAuthErrorMessage(authError) : undefined,
    cause?.name ? `cause ${cause.name}` : undefined,
  ]
    .filter(Boolean)
    .join(" — ");
  console.error(`Supabase ${operation} request failed: ${details}`);
}

function getSafeNextPath() {
  const nextPath = new URLSearchParams(window.location.search).get("next");
  if (!nextPath?.startsWith("/")) return "/compte";
  const destination = new URL(nextPath, window.location.origin);
  return destination.origin === window.location.origin
    ? `${destination.pathname}${destination.search}${destination.hash}`
    : "/compte";
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [configured] = useState(isSupabaseConfigured);
  const [awaitingSignupLink, setAwaitingSignupLink] = useState(false);
  const [pendingSignupEmail, setPendingSignupEmail] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = awaitingSignupLink
      ? pendingSignupEmail
      : String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const nextPath = getSafeNextPath();

    setSubmitting(true);
    setMessage("");
    setError(false);

    try {
      const supabase = createClient();
      if (mode === "signup") {
        const firstName = String(formData.get("firstName") ?? "").trim();
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: firstName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        });
        if (authError) throw authError;
        // Supabase masks duplicate addresses as a successful response when confirmation is enabled.
        if (data.user?.identities?.length === 0) {
          setError(true);
          setMessage("Cette adresse e-mail est déjà utilisée. Connectez-vous ou utilisez une autre adresse.");
          return;
        }
        if (data.session) {
          router.replace(nextPath);
          router.refresh();
          return;
        }
        setPendingSignupEmail(email);
        setAwaitingSignupLink(true);
        setMessage("Si l’adresse peut être inscrite, un lien de confirmation lui sera envoyé. Ouvrez ce lien pour activer votre compte.");
      } else if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authError) {
          setError(true);
          setMessage("Connexion impossible. Vérifiez vos identifiants et confirmez votre adresse e-mail.");
          return;
        }
        router.replace(nextPath);
        router.refresh();
      } else if (mode === "forgot") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/reinitialiser`,
        });
        if (authError) throw authError;
        setMessage("Si un compte correspond à cette adresse, un lien de réinitialisation va être envoyé.");
      } else {
        if (password !== String(formData.get("passwordConfirmation") ?? "")) {
          setError(true);
          setMessage("Les mots de passe ne correspondent pas.");
          return;
        }
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setMessage("Votre mot de passe a été modifié. Vous êtes connecté.");
        router.replace("/compte");
        router.refresh();
      }
    } catch (authError) {
      logAuthFailure(mode, authError);
      setError(true);
      const authStatus = getAuthErrorStatus(authError);
      const authCode = getAuthErrorCode(authError);
      setMessage(
        mode === "signup"
          ? authCode === "user_already_exists" || authCode === "email_exists"
            ? "Cette adresse e-mail est déjà utilisée. Connectez-vous ou utilisez une autre adresse."
            : authStatus !== undefined && authStatus >= 500
              ? "Supabase a rencontré une erreur pendant l’inscription. Consultez Authentication → Logs ; si l’erreur concerne l’envoi d’e-mail, vérifiez les identifiants SMTP Brevo."
              : "Inscription impossible pour le moment. Vérifiez les réglages Auth du projet Supabase."
          : mode === "forgot"
            ? "Le lien de réinitialisation n’a pas pu être demandé."
            : mode === "reset"
              ? "Le nouveau mot de passe n’a pas pu être enregistré. Demandez un nouveau lien."
              : "Connexion impossible pour le moment. Réessayez."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function resendSignupLink() {
    setSubmitting(true);
    setMessage("");
    setError(false);
    try {
      const { error: resendError } = await createClient().auth.resend({
        type: "signup",
        email: pendingSignupEmail,
      });
      if (resendError) throw resendError;
      setMessage("Si l’adresse peut être inscrite, un nouveau lien de confirmation lui sera envoyé.");
    } catch (authError) {
      logAuthFailure("signup link resend", authError);
      setError(true);
      setMessage("Le lien de confirmation n’a pas pu être renvoyé. Attendez un instant puis réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl border border-apple-light-200 bg-white p-6 shadow-sm dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8">
        <h1 className="text-3xl font-bold text-apple-dark-900 dark:text-apple-light-50">
          {mode === "signup" && awaitingSignupLink
            ? "Vérifiez votre boîte e-mail"
            : headings[mode]}
        </h1>
        <p className="mt-3 text-sm text-apple-gray-600 dark:text-apple-gray-400">
          {mode === "signup" && awaitingSignupLink
            ? `Ouvrez le lien de confirmation envoyé à ${pendingSignupEmail}. Il activera votre compte et vous ramènera sur la page demandée. Si votre messagerie ouvre un nouvel onglet, vous pourrez le fermer après le chargement et revenir ici.`
            : mode === "signup"
            ? "Créez votre espace TECHUNIV. Un lien vous sera envoyé pour confirmer votre adresse e-mail."
            : mode === "login"
              ? "Connectez-vous pour accéder à votre espace personnel."
              : mode === "forgot"
                ? "Nous vous enverrons un lien pour choisir un nouveau mot de passe."
                : "Le lien reçu par e-mail vous permet de définir un nouveau mot de passe."}
        </p>

        {!configured ? (
          <p role="alert" className="form-error mt-6">
            L’authentification Supabase n’est pas configurée. Vérifiez l’URL et la clé publiable du projet.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 grid gap-5">
            {mode === "signup" && !awaitingSignupLink && (
              <div>
                <label htmlFor="auth-first-name" className="form-label">Votre prénom</label>
                <input
                  id="auth-first-name"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  required
                  minLength={2}
                  maxLength={80}
                  className="form-input"
                />
              </div>
            )}
            {mode !== "reset" && !(mode === "signup" && awaitingSignupLink) && (
              <div>
                <label htmlFor="auth-email" className="form-label">Adresse e-mail</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  className="form-input"
                />
              </div>
            )}
            {mode !== "forgot" && !(mode === "signup" && awaitingSignupLink) && (
              <div>
                <label htmlFor="auth-password" className="form-label">
                  {mode === "reset" ? "Nouveau mot de passe" : "Mot de passe"}
                </label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={mode === "login" ? 1 : 8}
                  maxLength={128}
                  className="form-input"
                />
              </div>
            )}
            {mode === "reset" && (
              <div>
                <label htmlFor="auth-password-confirmation" className="form-label">
                  Confirmer le mot de passe
                </label>
                <input
                  id="auth-password-confirmation"
                  name="passwordConfirmation"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  className="form-input"
                />
              </div>
            )}
            {mode === "signup" && awaitingSignupLink ? (
              <div className="flex flex-wrap gap-4 text-sm">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void resendSignupLink()}
                  className="font-medium text-apple-primary hover:underline disabled:opacity-60"
                >
                  {submitting ? "Envoi en cours…" : "Renvoyer le lien"}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setAwaitingSignupLink(false);
                    setPendingSignupEmail("");
                    setMessage("");
                    setError(false);
                  }}
                  className="font-medium text-apple-gray-600 hover:underline dark:text-apple-gray-400"
                >
                  Changer d’adresse
                </button>
              </div>
            ) : (
              <button type="submit" disabled={submitting} className="primary-button">
                {submitting
                  ? "Veuillez patienter…"
                  : mode === "signup"
                  ? "Créer mon compte"
                  : mode === "login"
                    ? "Se connecter"
                    : mode === "forgot"
                      ? "Envoyer le lien"
                    : "Enregistrer le mot de passe"}
              </button>
            )}
            {message && (
              <p role={error ? "alert" : "status"} className={error ? "form-error" : "form-success"}>
                {message}
              </p>
            )}
          </form>
        )}

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {mode === "login" && (
            <>
              <Link href="/inscription" className="font-medium text-apple-primary hover:underline">Créer un compte</Link>
              <Link href="/mot-de-passe-oublie" className="font-medium text-apple-primary hover:underline">Mot de passe oublié ?</Link>
            </>
          )}
          {mode === "signup" && (
            <Link href="/connexion" className="font-medium text-apple-primary hover:underline">Déjà inscrit ? Se connecter</Link>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <Link href="/connexion" className="font-medium text-apple-primary hover:underline">Retour à la connexion</Link>
          )}
        </div>
      </div>
    </section>
  );
}
