import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function AuthCallbackErrorPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-apple-light-50 px-4 py-16 dark:bg-apple-dark-950 sm:px-6 sm:py-24">
        <section className="mx-auto max-w-lg rounded-2xl border border-apple-light-200 bg-white p-6 dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8">
          <h1 className="text-2xl font-bold text-apple-dark-900 dark:text-apple-light-50">
            Lien de confirmation invalide ou expiré
          </h1>
          <p className="mt-4 text-apple-gray-600 dark:text-apple-gray-400">
            Demande un nouveau lien d’inscription ou de réinitialisation de mot de passe.
          </p>
          <Link href="/connexion" className="primary-button mt-6 inline-flex">
            Retour à la connexion
          </Link>
        </section>
      </main>
    </>
  );
}
