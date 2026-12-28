import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogComments } from "@/components/BlogComments";
import { Navbar } from "@/components/Navbar";
import { sampleBlogPosts } from "@/lib/blog-posts";

export function generateStaticParams() {
  return sampleBlogPosts.map((post) => ({ slug: post.id }));
}

export default function BlogArticlePage({
  params,
}: PageProps<"/blog/[slug]">) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Suspense
        fallback={
          <main className="bg-apple-light-50 py-16 dark:bg-apple-dark-950 sm:py-24">
            <p className="mx-auto max-w-3xl px-4 text-apple-gray-600 dark:text-apple-gray-400 sm:px-6">
              Chargement de l’article…
            </p>
          </main>
        }
      >
        <BlogArticleContent params={params} />
      </Suspense>
    </div>
  );
}

async function BlogArticleContent({
  params,
}: {
  params: PageProps<"/blog/[slug]">["params"];
}) {
  const { slug } = await params;
  const post = sampleBlogPosts.find((item) => item.id === slug);
  if (!post) notFound();

  return (
      <main className="bg-apple-light-50 py-16 dark:bg-apple-dark-950 sm:py-24">
        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          <Link href="/blog" className="mb-8 inline-flex font-medium text-apple-primary hover:underline">
            ← Retour au blog
          </Link>
          <aside className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
            <strong>Article de démonstration.</strong> Le contenu, la signature et la date sont provisoires et doivent être confirmés ou remplacés avant publication officielle.
          </aside>
          <header className="mb-10">
            <p className="mb-3 text-sm text-apple-gray-600 dark:text-apple-gray-400">
              {post.author} · {post.date} · Lecture : {post.readingTime}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-apple-dark-900 dark:text-apple-light-50 sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-5 text-lg text-apple-gray-600 dark:text-apple-gray-400">
              {post.excerpt}
            </p>
          </header>
          <div className="grid gap-8 rounded-2xl border border-apple-light-200 bg-white p-6 dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8">
            {post.content.map((section) => (
              <section key={section.heading}>
                <h2 className="mb-3 text-xl font-semibold text-apple-dark-900 dark:text-apple-light-50">
                  {section.heading}
                </h2>
                <div className="grid gap-4 text-base leading-7 text-apple-gray-600 dark:text-apple-gray-400">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
          <section aria-label="Commentaires de l’article" className="mt-10 rounded-2xl border border-apple-light-200 bg-white p-6 dark:border-apple-dark-800 dark:bg-apple-dark-900 sm:p-8">
            <h2 className="mb-5 text-2xl font-bold text-apple-dark-900 dark:text-apple-light-50">
              Discussion
            </h2>
            <BlogComments articleSlug={post.id} />
          </section>
        </article>
      </main>
  );
}
