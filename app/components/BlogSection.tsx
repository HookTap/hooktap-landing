import { hygraphFetch } from "@/app/lib/hygraph";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

const LATEST_POSTS_QUERY = `
  query LatestPosts {
    posts(first: 3, orderBy: date_DESC) {
      title
      slug
      excerpt
      date
      image {
        url
      }
    }
  }
`;

export async function BlogSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "blog" });
  
  // Explicitly fetch data for this locale
  const { posts } = await hygraphFetch<{ posts: any[] }>(LATEST_POSTS_QUERY, {}, locale);

  if (!posts || posts.length === 0) return null;

  return (
    <>
      {/* Same header template as the other landing sections */}
      <h2 className="t-section max-w-[22ch]">{t("title")}</h2>
      <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-white/65">{t("subtitle")}</p>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-3">
        {posts.map((post) => (
          <article key={post.slug} className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-[#121212] ring-1 ring-white/[0.08] transition-colors hover:ring-white/20">
            {/* Using object syntax for typed dynamic routes */}
            <Link 
              href={{
                pathname: "/blog/[slug]",
                params: { slug: post.slug }
              }} 
              locale={locale as "en" | "de"} 
              className="absolute inset-0 z-10 rounded-[2rem]"
              aria-label={post.title}
            />
            
            <div className="aspect-[16/9] relative overflow-hidden">
              {post.image?.url && <Image
                src={post.image.url}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />}
            </div>
            
            <div className="flex flex-1 flex-col p-6">
              <time dateTime={post.date} className="text-xs text-white/50 mb-3 block">
                {new Date(post.date).toLocaleDateString(locale === "de" ? "de-DE" : "en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <h3 className="mb-3 text-xl font-semibold tracking-[-0.02em] text-white transition-colors group-hover:text-[var(--red)]">
                {post.title}
              </h3>
              <p className="text-sm text-white/60 line-clamp-2 mb-4">
                {post.excerpt}
              </p>
              <div className="mt-auto text-sm font-semibold text-[var(--red)]">
                <span aria-hidden>{t("readMore")} →</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Link href="/blog" locale={locale as "en" | "de"} className="btn mt-10 rounded-full border-white/25 bg-transparent px-6 text-white hover:border-white hover:bg-white hover:text-black">
        {t("viewAll")}
      </Link>
    </>
  );
}
