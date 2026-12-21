import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, CheckCircle2, Clock, User } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";
import { BLOG_ITEMS, NEWS_ITEMS, getLocalizedArticle } from "../data/contentData";

export default function ArticleDetailPage({ type = "news" }) {
  const { slug } = useParams();
  const { t, lang } = useI18n();

  const isNews = type === "news";
  const basePath = isNews ? "/haberler" : "/blog";
  const collection = isNews ? NEWS_ITEMS : BLOG_ITEMS;

  const rawItem = collection.find((i) => i.slug === slug) || collection[0];
  const article = getLocalizedArticle(rawItem, lang);

  const related = collection
    .filter((i) => i.slug !== rawItem.slug && i.categoryKey === rawItem.categoryKey)
    .slice(0, 3)
    .map((i) => getLocalizedArticle(i, lang));

  useSEO({
    title: `${article.title} | ${t("brand")}`,
    description: article.summary,
    path: `${basePath}/${article.slug}`,
    lang,
    type: "article",
    image: article.image,
    keywords: `${article.category}, ${article.title}, tam vaktinde`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": isNews ? "NewsArticle" : "BlogPosting",
        headline: article.title,
        description: article.summary,
        image: [article.image],
        datePublished: article.publishedAt,
        dateModified: article.publishedAt,
        inLanguage: lang,
        author: { "@type": "Organization", name: article.author },
        publisher: {
          "@type": "Organization",
          name: "Tam Vaktinde",
          logo: { "@type": "ImageObject", url: "https://www.tamvaktinde.com.tr/favicon.svg" },
        },
        mainEntityOfPage: `https://www.tamvaktinde.com.tr${basePath}/${article.slug}`,
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: article.faq.q,
            acceptedAnswer: { "@type": "Answer", text: article.faq.a },
          },
        ],
      },
    ],
  });

  return (
    <PublicLayout>
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to={basePath}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("back_to_list")}</span>
        </Link>

        <div className="mt-5">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {article.category}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {article.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {article.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {article.publishedAt}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {article.readMinutes} {t("min_read")}
            </span>
          </div>
        </div>

        {/* Topic-Matched Hero Visual */}
        <div className="mt-7 overflow-hidden rounded-[24px] border border-black/[0.06] dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04]">
          <img
            src={article.image}
            alt={article.title}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        {/* GEO Key Takeaways Box */}
        <div className="mt-8 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-6 dark:border-indigo-500/25 dark:bg-indigo-500/10">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t("key_takeaways")}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {article.takeaways.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Article Body */}
        <div className="mt-8 space-y-5 text-[16px] leading-8 text-slate-700 dark:text-slate-200">
          {article.paragraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {/* Embedded FAQ Snippet (GEO Boost) */}
        <div className="mt-10 card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {article.faq.q}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {article.faq.a}
          </p>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-14 border-t border-slate-200 pt-10 dark:border-white/[0.08]">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">
              {t("related_articles")}
            </h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`${basePath}/${rel.slug}`}
                  className="card ios-press overflow-hidden p-0 flex flex-col"
                >
                  <img
                    src={rel.image}
                    alt={rel.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {rel.publishedAt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </PublicLayout>
  );
}
