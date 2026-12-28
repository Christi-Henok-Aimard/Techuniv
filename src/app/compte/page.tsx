import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, BriefcaseBusiness, CircleCheck, GraduationCap, UserRound } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { signOutAction } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";
import { getUserDisplayName } from "@/lib/user-display-name";

export default function AccountPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<main className="flex-1 bg-apple-light-50 dark:bg-apple-dark-950" />}>
        <AccountDetails />
      </Suspense>
    </>
  );
}

async function AccountDetails() {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) redirect("/connexion");
  const displayName = getUserDisplayName(data.user);

  return (
    <main className="flex-1 bg-apple-light-50 px-4 py-12 dark:bg-apple-dark-950 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <section className="overflow-hidden rounded-3xl border border-apple-light-200 bg-white shadow-sm dark:border-apple-dark-800 dark:bg-apple-dark-900">
          <div className="bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-8 text-white sm:px-10 sm:py-10">
            <p className="text-sm font-semibold text-blue-100">Votre espace TECHUNIV</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <span className="flex size-16 items-center justify-center rounded-full border border-white/30 bg-white/15">
                <UserRound aria-hidden="true" size={32} />
              </span>
              <div>
                <h1 className="text-3xl font-bold sm:text-4xl">Bonjour {displayName}</h1>
                <p className="mt-2 break-all text-sm text-blue-100">{data.user.email}</p>
              </div>
            </div>
          </div>
          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-apple-light-200 pb-6 dark:border-apple-dark-800">
              <div className="flex items-center gap-2 text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300">
                <CircleCheck aria-hidden="true" className="text-green-600 dark:text-green-400" size={19} />
                Adresse e-mail confirmée
              </div>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-lg border border-apple-light-300 px-4 py-2 text-sm font-semibold text-apple-gray-700 transition-colors hover:border-red-300 hover:text-red-600 dark:border-apple-dark-700 dark:text-apple-gray-300 dark:hover:text-red-400"
                >
                  Se déconnecter
                </button>
              </form>
            </div>
            <div className="mt-7">
              <h2 className="text-xl font-bold text-apple-dark-900 dark:text-apple-light-50">
                Que souhaitez-vous faire ?
              </h2>
              <p className="mt-2 text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
                Retrouvez ici les accès rapides pour échanger avec TECHUNIV et découvrir les ressources.
              </p>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <Link
                  href="/besoins-clients"
                  className="group rounded-2xl border border-apple-light-200 p-5 transition-colors hover:border-apple-primary hover:bg-blue-50/50 dark:border-apple-dark-800 dark:hover:bg-blue-950/20"
                >
                  <BriefcaseBusiness aria-hidden="true" className="text-apple-primary" size={24} />
                  <h3 className="mt-4 font-semibold text-apple-dark-900 dark:text-apple-light-50">Présenter un projet</h3>
                  <p className="mt-2 text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
                    Décrivez votre besoin pour préparer un premier échange.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-apple-primary">
                    Faire une demande <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
                <Link
                  href="/formation"
                  className="group rounded-2xl border border-apple-light-200 p-5 transition-colors hover:border-apple-primary hover:bg-blue-50/50 dark:border-apple-dark-800 dark:hover:bg-blue-950/20"
                >
                  <GraduationCap aria-hidden="true" className="text-apple-primary" size={24} />
                  <h3 className="mt-4 font-semibold text-apple-dark-900 dark:text-apple-light-50">Demander une formation</h3>
                  <p className="mt-2 text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
                    Partagez votre niveau, votre format et vos objectifs.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-apple-primary">
                    Voir les formations <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
                <Link
                  href="/blog"
                  className="group rounded-2xl border border-apple-light-200 p-5 transition-colors hover:border-apple-primary hover:bg-blue-50/50 dark:border-apple-dark-800 dark:hover:bg-blue-950/20"
                >
                  <BookOpen aria-hidden="true" className="text-apple-primary" size={24} />
                  <h3 className="mt-4 font-semibold text-apple-dark-900 dark:text-apple-light-50">Lire le blog</h3>
                  <p className="mt-2 text-sm leading-6 text-apple-gray-600 dark:text-apple-gray-400">
                    Parcourez les tutoriels et réflexions numériques.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-apple-primary">
                    Explorer les articles <ArrowRight aria-hidden="true" size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
