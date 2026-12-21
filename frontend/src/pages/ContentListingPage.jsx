import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Clock, Newspaper, Search, ChevronLeft, ChevronRight } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";
import {
  BLOG_ITEMS,
  CONTENT_CATEGORIES,
  NEWS_ITEMS,
  getLocalizedArticle,
} from "../data/contentData";

const PAGE_SIZE = 12;

export default function ContentListingPage({ type = "news" }) {
  const { t, lang } = useI18n();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [page, setPage] = useState(1);

  const isNews = type === "news";
  const basePath = isNews ? "/haberler" : "/blog";
  const rawItems = isNews ? NEWS_ITEMS : BLOG_ITEMS;

  const localizedItems = useMemo(
    () => rawItems.map((item) => getLocalizedArticle(item, lang)),
    [rawItems, lang]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return localizedItems.filter((item) => {
      if (selectedCategory !== "all" && item.categoryKey !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [localizedItems, search, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useSEO({
    title: `${isNews ? t("news_title") : t("blog_title")} | ${t("brand")}`,
    description: isNews ? t("news_subtitle") : t("blog_subtitle"),
    path: basePath,
    lang,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${isNews ? t("news_title") : t("blog_title")} — Tam Vaktinde`,
      url: `https://www.tamvaktinde.com.tr${basePath}`,
      numberOfItems: localizedItems.length,
    },
  });

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {isNews ? <Newspaper className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
            <span>{localizedItems.length} {isNews ? t("nav_news") : t("nav_blog")}</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {isNews ? t("news_title") : t("blog_title")}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            {isNews ? t("news_subtitle") : t("blog_subtitle")}
          </p>
        </div>

        {/* Search & Category Filters */}
        <div className="mt-8 space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t("search_placeholder")}
              className="input ps-10"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 dark:border-white/10 dark:bg-[#16181F] dark:text-slate-300 dark:hover:bg-white/10"
              }`}
            >
              {t("all_categories")} ({localizedItems.length})
            </button>
            {CONTENT_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === cat.key
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 dark:border-white/10 dark:bg-[#16181F] dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                {cat.labels[lang] || cat.labels.tr}
              </button>
            ))}
          </div>

          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {filtered.length} {t("showing_results")} • {t("page_label")} {safePage} / {totalPages}
          </p>
        </div>

        {/* Articles Grid */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((art) => (
            <article key={art.slug} className="card ios-press group overflow-hidden p-0 flex flex-col">
              <Link to={`${basePath}/${art.slug}`} className="flex flex-1 flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-white/[0.04]">
                  <img
                    src={art.image}
                    alt={art.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {art.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3 w-3" />
                        {art.readMinutes} {t("min_read")}
                      </span>
                    </div>
                    <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {art.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                      {art.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
                    <span>{art.publishedAt}</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                      {t("read_more")} →
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="btn-secondary gap-1 px-4"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{t("prev_page")}</span>
            </button>
            <span className="px-4 text-sm font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="btn-secondary gap-1 px-4"
            >
              <span>{t("next_page")}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
