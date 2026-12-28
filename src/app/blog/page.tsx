/* Page Blog - Liste des articles */

import Link from "next/link";
import { sampleBlogPosts } from "@/lib/blog-posts";
import { Navbar } from "@/components/Navbar";

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <section className="py-24 bg-apple-light-50 dark:bg-apple-dark-950">
        <div className="max-w-4xl mx-auto px-6">
          <h1 className="mb-8 text-3xl font-bold text-apple-dark-900 dark:text-apple-light-50">
            Blog TECHUNIV
          </h1>
          <aside className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
            <strong>Contenu de démonstration.</strong> Articles, signatures et dates sont provisoires et doivent être confirmés ou remplacés par les contenus réels de TECHUNIV.
          </aside>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sampleBlogPosts.map((post) => (
              <article
                key={post.id}
                className="rounded-xl border border-apple-light-200 bg-white p-6 transition-shadow duration-300 hover:shadow-lg dark:border-apple-dark-800 dark:bg-apple-dark-900"
              >
                <h2 className="mb-3 text-2xl font-semibold text-apple-dark-900 dark:text-apple-light-50">
                  <Link href={`/blog/${post.id}`} className="hover:text-apple-primary">
                    {post.title}
                  </Link>
                </h2>
                <p className="text-apple-gray-600 dark:text-apple-gray-400 line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex items-center gap-4 text-sm text-apple-gray-500 dark:text-apple-gray-400">
                  <span>{post.author}</span>
                  <span>{post.date}</span>
                </div>
                <Link
                  href={`/blog/${post.id}`}
                  className="mt-5 inline-flex rounded-lg bg-apple-primary px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Lire l&apos;article
                  <span className="sr-only"> : {post.title}</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}