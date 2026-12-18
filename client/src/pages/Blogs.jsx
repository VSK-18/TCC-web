import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Calendar, Clock, Search, Tag, User } from 'lucide-react';
import Cover from '../components/journal/Cover';
import { formatDate, useJournal } from '../components/journal/useJournal';
import Illustration from '../components/graphics/Illustration';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import SectionHeading from '../components/ui/SectionHeading';
import { featuredBuilds } from '../data/journal';

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[36px] rounded-full px-3.5 font-heading text-[13px] font-semibold transition-colors ${
        active ? 'bg-brand-navy text-white' : 'bg-brand-navy/[0.05] text-brand-navy/70 hover:bg-brand-navy/10 hover:text-brand-navy'
      }`}
    >
      {children}
    </button>
  );
}

export default function Blogs() {
  const blogs = useJournal();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [tag, setTag] = useState('');

  const { categories, tags } = useMemo(() => {
    const list = blogs ?? [];
    return {
      categories: [...new Set(list.map((b) => b.category))],
      tags: [...new Set(list.flatMap((b) => b.tags))],
    };
  }, [blogs]);

  // While someone is searching, results move up under the search box.
  const searching = search.trim() !== '';

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (blogs ?? []).filter((b) => {
      if (category !== 'All' && b.category !== category) return false;
      if (tag && !b.tags.includes(tag)) return false;
      if (!q) return true;
      return [b.title, b.excerpt, ...b.tags].some((s) => s?.toLowerCase().includes(q));
    });
  }, [blogs, search, category, tag]);

  return (
    <div className="overflow-x-clip">
      <PageHeader eyebrow="Insights" title="The Curious" highlight="Journal" intro="Build logs, how-it-works guides and project ideas from the lab." compact>
        <div className="relative mx-auto mt-8 max-w-md">
          <label htmlFor="journal-search" className="sr-only">
            Search the journal
          </label>
          <input
            id="journal-search"
            type="search"
            placeholder="Search journals or tech stacks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field rounded-full py-3.5 pl-5 pr-12 shadow-sheet"
          />
          <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-navy/35" aria-hidden="true" />
        </div>
        <p className="mono-label mt-4 h-4 text-brand-ink/50" aria-live="polite">
          {searching && blogs ? `${shown.length} ${shown.length === 1 ? 'article' : 'articles'} found` : ''}
        </p>
      </PageHeader>

      {!searching && (
        <section className="py-20 md:py-24" aria-labelledby="featured-title">
          <div className="mx-auto max-w-site px-5 sm:px-8">
            <SectionHeading id="featured-title" align="left" eyebrow="Research builds" title="Featured builds" />
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredBuilds.map((b, i) => (
                <Reveal as="li" key={b.title} delay={i * 0.06} className="group overflow-hidden rounded-[1.5rem] border border-brand-navy/10 bg-white shadow-sheet transition-shadow hover:shadow-premium-hover">
                  <div className="aspect-[4/3] overflow-hidden">
                    <Illustration kind={b.kind} tone="navy" aspect="landscape" className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-heading text-lg font-bold leading-snug text-brand-navy">{b.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-brand-ink/65">{b.desc}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="border-t border-brand-navy/[0.06] bg-white/60 py-20 md:py-24" aria-labelledby="articles-title">
        <div className="mx-auto grid max-w-site gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <h2 id="articles-title" className="sr-only">
              Articles
            </h2>
            {blogs === null ? (
              <div className="flex flex-col gap-6" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-56 animate-pulse rounded-[1.5rem] bg-brand-navy/[0.05]" />
                ))}
              </div>
            ) : shown.length === 0 ? (
              <div className="sheet px-6 py-16 text-center">
                <p className="font-heading text-lg font-bold text-brand-navy">No articles match your search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setTag('');
                  }}
                  className="btn-ghost mt-5"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <motion.ul layout className="flex flex-col gap-6">
                <AnimatePresence initial={false} mode="popLayout">
                  {shown.map((blog) => (
                    <motion.li
                      layout
                      key={blog._id ?? blog.slug}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.35 }}
                    >
                      <article className="group relative grid overflow-hidden rounded-[1.5rem] border border-brand-navy/10 bg-white shadow-sheet transition-shadow duration-300 focus-within:shadow-premium-hover hover:shadow-premium-hover md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                        <div className="aspect-[2/1] overflow-hidden md:aspect-auto">
                          <Cover blog={blog} className="transition-transform duration-700 group-hover:scale-105" />
                        </div>
                        <div className="flex flex-col p-6 md:p-7">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-brand-ink/55">
                            <span className="mono-label text-brand-primary">{blog.category}</span>
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> {formatDate(blog.createdAt)}
                            </span>
                            {blog.readTime && (
                              <span className="flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {blog.readTime}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-3 font-heading text-xl font-extrabold leading-tight text-brand-navy md:text-2xl">
                            <Link to={`/blogs/${blog.slug}`} className="after:absolute after:inset-0 hover:text-brand-primary">
                              {blog.title}
                            </Link>
                          </h3>
                          <p className="mt-2 flex-1 text-[15px] leading-relaxed text-brand-ink/65">{blog.excerpt}</p>
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <span className="flex items-center gap-1.5 text-[13px] text-brand-ink/55">
                              <User className="h-3.5 w-3.5" aria-hidden="true" /> {blog.author}
                            </span>
                            <span className="inline-flex items-center gap-1 font-heading text-sm font-semibold text-brand-primary">
                              Read Article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </article>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>

          <aside className="flex flex-col gap-6 lg:col-span-3" aria-label="Filters">
            <div className="sheet p-5 lg:sticky lg:top-28">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-brand-navy">
                <Tag className="h-4 w-4 text-brand-primary" aria-hidden="true" /> Categories
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <FilterChip active={category === 'All'} onClick={() => setCategory('All')}>
                  All
                </FilterChip>
                {categories.map((c) => (
                  <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>
                    {c}
                  </FilterChip>
                ))}
              </div>
              <h2 className="mt-7 flex items-center gap-2 font-heading text-base font-bold text-brand-navy">
                <Tag className="h-4 w-4 text-brand-primary" aria-hidden="true" /> Tags
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <FilterChip active={tag === ''} onClick={() => setTag('')}>
                  All Tags
                </FilterChip>
                {tags.map((t) => (
                  <FilterChip key={t} active={tag === t} onClick={() => setTag(t)}>
                    {t}
                  </FilterChip>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
