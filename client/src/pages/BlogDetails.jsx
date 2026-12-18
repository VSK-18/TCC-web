import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'motion/react';
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from 'lucide-react';
import Cover from '../components/journal/Cover';
import { formatDate, useArticle, useJournal } from '../components/journal/useJournal';
import Reveal from '../components/ui/Reveal';
import CurioIllustration from '../components/graphics/CurioIllustration';

function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });
  return <motion.div className="fixed inset-x-0 top-0 z-[55] h-1 origin-left bg-brand-gold" style={{ scaleX }} aria-hidden="true" />;
}

function MoreFromJournal({ current }) {
  const blogs = useJournal();
  if (!blogs) return null;
  const sameCategory = blogs.filter((b) => b.slug !== current.slug && b.category === current.category);
  const others = blogs.filter((b) => b.slug !== current.slug && b.category !== current.category);
  const picks = [...sameCategory, ...others].slice(0, 3);
  if (!picks.length) return null;
  return (
    <section className="border-t border-brand-navy/[0.06] bg-white/60 py-20" aria-labelledby="more-title">
      <div className="mx-auto max-w-site px-5 sm:px-8">
        <h2 id="more-title" className="font-heading text-3xl font-extrabold text-brand-navy">
          More from the journal
        </h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {picks.map((b) => (
            <Reveal as="li" key={b.slug} className="group relative overflow-hidden rounded-[1.5rem] border border-brand-navy/10 bg-white shadow-sheet transition-shadow hover:shadow-premium-hover">
              <div className="aspect-[2/1] overflow-hidden">
                <Cover blog={b} caption={false} className="transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <span className="mono-label text-brand-primary">{b.category}</span>
                <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-brand-navy">
                  <Link to={`/blogs/${b.slug}`} className="after:absolute after:inset-0 hover:text-brand-primary">
                    {b.title}
                  </Link>
                </h3>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function BlogDetails() {
  const { slug } = useParams();
  const { loading, blog } = useArticle(slug);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center" role="status">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent" />
        <span className="sr-only">Loading article</span>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-5 pt-28 text-center">
        <CurioIllustration lost className="h-48 w-auto" />
        <h1 className="mt-6 font-heading text-3xl font-extrabold text-brand-navy">Article not found</h1>
        <p className="mt-3 text-brand-ink/65">This article may have moved. The rest of the journal is one click away.</p>
        <Link to="/blogs" className="btn-primary mt-8">
          Back to the journal
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-clip">
      <ReadingProgress />
      <article className="pb-20 pt-28 md:pt-36">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <Link to="/blogs" className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-brand-primary hover:text-brand-gold-deep">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to the journal
          </Link>
          <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <span className="mono-label mt-8 block text-brand-primary">{blog.category}</span>
            <h1 className="mt-3 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-brand-navy md:text-5xl">{blog.title}</h1>
            {blog.excerpt && <p className="mt-5 text-xl leading-relaxed text-brand-ink/65">{blog.excerpt}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-brand-ink/60">
              <span className="flex items-center gap-2">
                <User className="h-4 w-4 text-brand-primary" aria-hidden="true" /> {blog.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-brand-primary" aria-hidden="true" /> {formatDate(blog.createdAt, 'long')}
              </span>
              {blog.readTime && (
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand-primary" aria-hidden="true" /> {blog.readTime}
                </span>
              )}
            </div>
          </motion.header>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-10 max-w-5xl px-5 sm:px-8"
        >
          <div className="aspect-[2/1] overflow-hidden rounded-[1.75rem] shadow-premium">
            <Cover blog={blog} />
          </div>
        </motion.div>

        <div className="mx-auto mt-12 max-w-3xl px-5 sm:px-8">
          <div className="article" dangerouslySetInnerHTML={{ __html: blog.content }} />
          {blog.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2 border-t border-brand-navy/10 pt-8" aria-label="Tags">
              {blog.tags.map((t) => (
                <li key={t} className="mono-label rounded-full bg-brand-primary/[0.07] px-3 py-1.5 text-brand-primary">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[1.5rem] bg-brand-navy p-7 text-white sm:flex-row sm:items-center">
            <p className="font-heading text-xl font-bold">Want to build things like this?</p>
            <Link to="/contact?form=register" className="btn-gold shrink-0">
              Register a student <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
      <MoreFromJournal current={blog} />
    </div>
  );
}
