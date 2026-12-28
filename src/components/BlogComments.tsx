"use client";

import { FormEvent, useEffect, useState } from "react";
import { VerifiedAccountGate } from "@/components/VerifiedAccountGate";

type Comment = {
  id: string;
  author_name: string;
  body: string;
  created_at: string;
};

export function BlogComments({ articleSlug }: { articleSlug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isError, setIsError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(`/api/comments?article=${encodeURIComponent(articleSlug)}`)
      .then(async (response) => {
        const result = (await response.json()) as {
          comments?: Comment[];
          error?: string;
        };
        if (!response.ok) throw new Error(result.error ?? "Commentaires indisponibles.");
        if (active) setComments(result.comments ?? []);
      })
      .catch((error: unknown) => {
        if (active) {
          setIsError(true);
          setMessage(error instanceof Error ? error.message : "Commentaires indisponibles.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [articleSlug, retryCount]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    setIsError(false);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleSlug,
          authorName: formData.get("authorName"),
          email: formData.get("email"),
          body: formData.get("body"),
          extraField: formData.get("extraField"),
        }),
      });
      const result = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Le commentaire n’a pas pu être envoyé.");

      form.reset();
      setMessage(result.message ?? "Commentaire envoyé pour modération.");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Une erreur inattendue est survenue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <details className="mt-5 border-t border-apple-light-200 pt-4 dark:border-apple-dark-800">
      <summary className="cursor-pointer font-medium text-apple-primary">
        Commentaires
        {loading ? " (chargement…)" : isError ? " (indisponibles)" : ` (${comments.length})`}
      </summary>
      <div className="mt-4 grid gap-4">
        {loading && <p className="text-sm text-apple-gray-600 dark:text-apple-gray-400">Chargement des commentaires…</p>}
        {isError && (
          <div className="grid gap-2">
            <p role="status" className="text-sm text-apple-gray-600 dark:text-apple-gray-400">
              Les commentaires ne peuvent pas être chargés pour le moment. Vous pouvez réessayer.
            </p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setIsError(false);
                setMessage("");
                setRetryCount((count) => count + 1);
              }}
              className="w-fit text-sm font-medium text-apple-primary hover:underline"
            >
              Recharger la page
            </button>
          </div>
        )}
        {!loading && !isError && comments.length === 0 && (
          <p className="text-sm text-apple-gray-600 dark:text-apple-gray-400">Pas encore de commentaire publié.</p>
        )}
        {comments.map((comment) => (
          <article key={comment.id} className="rounded-lg bg-apple-light-50 p-3 dark:bg-apple-dark-800">
            <p className="whitespace-pre-wrap text-sm text-apple-dark-900 dark:text-apple-light-50">{comment.body}</p>
            <p className="mt-2 text-xs text-apple-gray-600 dark:text-apple-gray-400">
              {comment.author_name} · {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(comment.created_at))}
            </p>
          </article>
        ))}
        <VerifiedAccountGate>
          <form onSubmit={handleSubmit} className="grid gap-3">
            <label className="form-label" htmlFor={`comment-name-${articleSlug}`}>Votre nom</label>
            <input id={`comment-name-${articleSlug}`} name="authorName" required maxLength={80} autoComplete="name" className="form-input" />
            <label className="form-label" htmlFor={`comment-email-${articleSlug}`}>Votre e-mail (non publié)</label>
            <input id={`comment-email-${articleSlug}`} name="email" type="email" required maxLength={254} autoComplete="email" className="form-input" />
            <label className="form-label" htmlFor={`comment-body-${articleSlug}`}>Votre commentaire</label>
            <textarea id={`comment-body-${articleSlug}`} name="body" required minLength={3} maxLength={2000} rows={3} className="form-input" />
            <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
              <label htmlFor={`comment-extra-${articleSlug}`}>Ne pas remplir ce champ</label>
              <input id={`comment-extra-${articleSlug}`} name="extraField" tabIndex={-1} autoComplete="off" />
            </div>
            <button type="submit" disabled={submitting} className="primary-button">
              {submitting ? "Envoi en cours…" : "Envoyer pour modération"}
            </button>
            {message && <p role={isError ? "alert" : "status"} className={isError ? "form-error" : "form-success"}>{message}</p>}
          </form>
        </VerifiedAccountGate>
      </div>
    </details>
  );
}
