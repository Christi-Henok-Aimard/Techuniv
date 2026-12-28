"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AccessState = "checking" | "allowed" | "signed-out" | "unavailable";

export function VerifiedAccountGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const configured = isSupabaseConfigured();
  const [access, setAccess] = useState<AccessState>(
    configured ? "checking" : "unavailable",
  );

  useEffect(() => {
    if (!configured) return;

    const supabase = createClient();
    let active = true;
    const updateAccess = (user: Session["user"] | null) => {
      if (active) setAccess(user?.email_confirmed_at ? "allowed" : "signed-out");
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((
      _event: AuthChangeEvent,
      session: Session | null,
    ) => {
      updateAccess(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  if (access === "allowed") return children;

  const returnTo = pathname?.startsWith("/") ? pathname : "/";
  const loginHref = `/connexion?next=${encodeURIComponent(returnTo)}`;
  const signupHref = `/inscription?next=${encodeURIComponent(returnTo)}`;

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl border border-apple-light-200 bg-white p-6 shadow-sm dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-apple-primary">
          Espace réservé aux membres
        </p>
        <h1 className="mt-3 text-2xl font-bold text-apple-dark-900 dark:text-apple-light-50">
          {access === "checking"
            ? "Vérification de votre compte…"
            : access === "unavailable"
              ? "Vérification momentanément indisponible"
              : "Connectez-vous pour continuer"}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
          {access === "checking"
            ? "Nous vérifions que votre adresse e-mail est confirmée."
            : access === "unavailable"
              ? "Le service de connexion ne répond pas. Réessayez dans quelques instants."
              : "Vous pouvez consulter le site librement. Pour publier un commentaire ou envoyer une demande, connectez-vous avec une adresse e-mail confirmée."}
        </p>
        {access === "signed-out" && (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={loginHref} className="primary-button">Se connecter</Link>
            <Link
              href={signupHref}
              className="rounded-lg border border-apple-light-300 px-5 py-3 font-semibold text-apple-dark-900 transition-colors hover:border-apple-primary dark:border-apple-dark-700 dark:text-apple-light-50"
            >
              Créer un compte
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
