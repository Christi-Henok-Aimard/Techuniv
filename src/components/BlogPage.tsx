import Link from "next/link";
import { sampleBlogPosts } from "@/lib/blog-posts";

export function BlogPost({
  id,
  title,
  excerpt,
  author,
  date,
}: {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
}) {
  return (
    <article className="mb-8 p-6 bg-white dark:bg-apple-dark-900 rounded-xl shadow-sm hover:shadow-md transition-shadow">
      <h2 className="mb-3 text-2xl font-semibold text-apple-dark-900 dark:text-apple-light-50">
        {title}
      </h2>
      <p className="mb-4 text-apple-gray-600 dark:text-apple-gray-400 line-clamp-3">
        {excerpt}
      </p>
      <div className="flex items-center gap-4 text-sm text-apple-gray-500 dark:text-apple-gray-400">
        <span>{author}</span>
        <span>{date}</span>
      </div>
      <div className="mt-4">
        <Link
          href={`/blog/${id}`}
          className="text-apple-primary hover:underline font-medium"
        >
          Lire l&apos;article complet
        </Link>
      </div>
    </article>
  );
}

export { sampleBlogPosts };