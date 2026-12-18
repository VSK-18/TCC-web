import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import Illustration from '../components/graphics/Illustration';
import PageHeader from '../components/ui/PageHeader';
import Reveal from '../components/ui/Reveal';
import { galleryCategories, gallerySketches } from '../data/gallery';

function Artwork({ item, large = false }) {
  if (item.imageUrl) {
    return (
      <img
        src={item.imageUrl}
        alt={item.caption || item.title || 'Gallery photo'}
        loading="lazy"
        className={large ? 'max-h-[62vh] w-full rounded-2xl object-contain' : 'h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]'}
      />
    );
  }
  return (
    <Illustration
      kind={item.kind}
      tone="paper"
      aspect={large ? 'landscape' : item.aspect}
      className={large ? 'mx-auto block h-auto max-h-[62vh] w-full rounded-2xl' : 'block h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]'}
    />
  );
}

function Lightbox({ item, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
    return undefined;
  }, [item]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="w-[min(56rem,calc(100vw-2rem))] max-w-none rounded-[1.75rem] bg-white p-0 shadow-2xl backdrop:bg-brand-ink/70 backdrop:backdrop-blur-sm"
      aria-label={item?.title || item?.caption || 'Gallery item'}
    >
      {item && (
        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4 px-1 pb-4">
            <div>
              <span className="mono-label text-brand-primary">
                {item.category}
                {!item.imageUrl && ' · Sketch'}
              </span>
              {item.title && <h2 className="mt-1 font-heading text-xl font-bold text-brand-navy">{item.title}</h2>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-navy/5 text-brand-navy hover:bg-brand-navy/10"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <Artwork item={item} large />
          {item.caption && <p className="px-1 pt-4 text-[15px] leading-relaxed text-brand-ink/70">{item.caption}</p>}
        </div>
      )}
    </dialog>
  );
}

export default function Gallery() {
  const [items, setItems] = useState(null);
  const [category, setCategory] = useState('All');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    let alive = true;
    axios
      .get('/api/gallery')
      .then((res) => {
        if (!alive) return;
        const photos = Array.isArray(res.data) ? res.data.filter((p) => p?.imageUrl) : [];
        setItems(photos.length ? photos : gallerySketches);
      })
      .catch(() => alive && setItems(gallerySketches));
    return () => {
      alive = false;
    };
  }, []);

  const list = items ?? [];
  const sketches = list.length > 0 && !list[0].imageUrl;
  const shown = category === 'All' ? list : list.filter((i) => i.category === category);

  return (
    <div className="overflow-x-clip">
      <PageHeader
        eyebrow="Showcase"
        title="Innovation"
        highlight="Gallery"
        intro="A visual documentation of student prototypes, hardware builds, and national tournaments. Real parts, real designs."
        compact
      >
        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter gallery">
          {galleryCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`relative min-h-[40px] rounded-full px-4 font-heading text-sm font-semibold transition-colors ${
                category === cat ? 'text-white' : 'bg-white text-brand-navy/70 ring-1 ring-brand-navy/10 hover:text-brand-navy'
              }`}
            >
              {category === cat && (
                <motion.span layoutId="gallery-tab" className="absolute inset-0 rounded-full bg-brand-navy" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">{cat}</span>
            </button>
          ))}
        </div>
      </PageHeader>

      <section className="py-14 md:py-20" aria-label="Gallery">
        <div className="mx-auto max-w-site px-5 sm:px-8">
          {sketches && (
            <p className="mono-label mb-8 text-center text-brand-navy/50">Blueprint sketches of lab builds · photos appear here as they are added</p>
          )}
          {items === null ? (
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3" aria-hidden="true">
              {[280, 380, 240, 320, 260, 360].map((h, i) => (
                <div key={i} className="mb-5 animate-pulse rounded-[1.5rem] bg-brand-navy/[0.05]" style={{ height: h }} />
              ))}
            </div>
          ) : (
            <motion.ul layout className="columns-1 gap-5 sm:columns-2 lg:columns-3">
              <AnimatePresence initial={false}>
                {shown.map((item) => (
                  <motion.li
                    layout
                    key={item._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35 }}
                    className="mb-5 break-inside-avoid"
                  >
                    <button
                      type="button"
                      onClick={() => setOpen(item)}
                      className="group block w-full overflow-hidden rounded-[1.5rem] border border-brand-navy/10 bg-white text-left shadow-sheet transition-shadow duration-300 hover:shadow-premium-hover"
                    >
                      <span className="relative block overflow-hidden">
                        <Artwork item={item} />
                        <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-navy opacity-0 shadow-sheet transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Maximize2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </span>
                      <span className="block border-t border-brand-navy/[0.07] p-5">
                        <span className="mono-label text-brand-primary">
                          {item.category}
                          {!item.imageUrl && ' · Sketch'}
                        </span>
                        {item.title && <span className="mt-1 block font-heading text-lg font-bold text-brand-navy">{item.title}</span>}
                        {item.caption && <span className="mt-1 block text-[14.5px] leading-relaxed text-brand-ink/65">{item.caption}</span>}
                      </span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
          {items !== null && shown.length === 0 && (
            <p className="py-16 text-center text-brand-ink/60">Nothing in this category yet. Try another filter.</p>
          )}

          <Reveal className="mt-16 flex flex-col items-center gap-4 text-center">
            <p className="max-w-md text-lg text-brand-ink/70">Want your student's build to be the next one here?</p>
            <Link to="/contact?form=register" className="btn-primary">
              Register a student <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <Lightbox item={open} onClose={() => setOpen(null)} />
    </div>
  );
}
