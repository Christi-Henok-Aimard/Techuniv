"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, UserRound, X } from "lucide-react";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { BrandMark } from "@/components/BrandMark";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getUserDisplayName } from "@/lib/user-display-name";

const navigationLinks = [
  { href: "/blog", label: "Blog", mobileLabel: "Blog", activeLabel: "Blog" },
  { href: "/projets", label: "Projets", mobileLabel: "Projets", activeLabel: "Projets" },
  { href: "/mot-du-freelancer", label: "Mot du freelancer", mobileLabel: "Mot du freelancer", activeLabel: "Freelancer" },
  { href: "/recherche-et-developpement", label: "R&D", mobileLabel: "Recherche et développement", activeLabel: "R&D" },
  { href: "/besoins-clients", label: "Votre projet", mobileLabel: "Présenter un projet", activeLabel: "Projet" },
  { href: "/formation", label: "Formation", mobileLabel: "Demander une formation", activeLabel: "Formation" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [authUser, setAuthUser] = React.useState<User | null>(null);
  const isCurrentPage = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const activeSection = navigationLinks.find((link) => isCurrentPage(link.href));

  const toggleDarkMode = () => {
    const html = document.documentElement;
    const isDark = html.classList.toggle("dark");
    window.localStorage.setItem("theme", isDark ? "dark" : "light");
  };

  React.useEffect(() => {
    const savedTheme = window.localStorage.getItem("theme");
    const useDarkTheme =
      savedTheme === "dark" ||
      (savedTheme !== "light" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", useDarkTheme);
  }, []);

  React.useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((
      _event: AuthChangeEvent,
      session: Session | null,
    ) => {
      if (active) setAuthUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const displayName = authUser ? getUserDisplayName(authUser) : "";

  return (
    <header className="sticky top-0 z-50 border-b border-apple-light-200 bg-white/95 backdrop-blur dark:border-apple-dark-800 dark:bg-apple-dark-950/95">
      <nav
        aria-label="Navigation principale"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          onClick={closeMenu}
          className="inline-flex shrink-0 items-center gap-2.5 text-xl font-bold text-apple-dark-900 dark:text-apple-light-50 sm:text-2xl"
        >
          <BrandMark className="size-9" />
          TECHUNIV
        </Link>
        <div className="hidden items-center gap-4 xl:flex">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrentPage(link.href) ? "page" : undefined}
              className="nav-link"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {activeSection && (
            <span
              aria-label={`Onglet actif : ${activeSection.activeLabel}`}
              className="inline-flex max-w-16 shrink-0 truncate rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-apple-primary dark:bg-blue-950/60 dark:text-blue-300 sm:max-w-none sm:px-3 sm:text-xs xl:hidden"
            >
              {activeSection.activeLabel}
            </span>
          )}
          {authUser ? (
            <Link
              href="/compte"
              onClick={closeMenu}
              className="hidden items-center gap-2 rounded-full border border-apple-light-200 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-apple-dark-900 transition-colors hover:border-apple-primary hover:bg-apple-light-50 dark:border-apple-dark-700 dark:text-apple-light-50 dark:hover:bg-apple-dark-800 sm:inline-flex"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-blue-100 text-apple-primary dark:bg-blue-950 dark:text-blue-300">
                <UserRound aria-hidden="true" size={17} />
              </span>
              {displayName}
            </Link>
          ) : (
            <>
              <Link href="/connexion" className="hidden text-sm font-medium text-apple-gray-600 hover:text-apple-primary dark:text-apple-gray-400 sm:inline">
                Connexion
              </Link>
              <Link href="/inscription" className="hidden rounded-lg bg-apple-primary px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:inline">
                Inscription
              </Link>
            </>
          )}
          <button
            onClick={toggleDarkMode}
            type="button"
            className="rounded-lg p-2 transition-colors hover:bg-apple-light-100 dark:hover:bg-apple-dark-800"
            aria-label="Basculer le thème clair ou sombre"
          >
            <Moon aria-hidden="true" className="dark:hidden" size={20} />
            <Sun aria-hidden="true" className="hidden dark:block" size={20} />
          </button>
          <button
            type="button"
            className="rounded-lg p-2 transition-colors hover:bg-apple-light-100 dark:hover:bg-apple-dark-800 xl:hidden"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          </button>
        </div>
      </nav>
      {menuOpen && (
        <div className="grid gap-1 border-t border-apple-light-200 bg-white px-4 py-3 dark:border-apple-dark-800 dark:bg-apple-dark-950 xl:hidden">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              aria-current={isCurrentPage(link.href) ? "page" : undefined}
              className="mobile-nav-link"
            >
              {link.mobileLabel}
            </Link>
          ))}
          {authUser ? (
            <Link href="/compte" onClick={closeMenu} className="mobile-nav-link">
              <span className="inline-flex items-center gap-2">
                <UserRound aria-hidden="true" size={18} />
                {displayName} — Mon espace
              </span>
            </Link>
          ) : (
            <>
              <Link href="/connexion" onClick={closeMenu} className="mobile-nav-link">Connexion</Link>
              <Link href="/inscription" onClick={closeMenu} className="mobile-nav-link">Créer un compte</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}