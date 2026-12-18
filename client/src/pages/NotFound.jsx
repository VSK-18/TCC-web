import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import CurioIllustration from '../components/graphics/CurioIllustration';

export default function NotFound() {
  return (
    <section className="relative overflow-hidden pb-24 pt-32 md:pt-40">
      <div className="blueprint-grid fade-edges pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex max-w-xl flex-col items-center px-5 text-center">
        <motion.div
          initial={{ rotate: -6, y: 10, opacity: 0 }}
          animate={{ rotate: 0, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 12 }}
        >
          <CurioIllustration lost className="h-56 w-auto" />
        </motion.div>
        <span className="mono-label mt-6 text-brand-primary">Error 404 · distance: unknown</span>
        <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-brand-navy md:text-5xl">Curio took a wrong turn.</h1>
        <p className="mt-4 text-lg leading-relaxed text-brand-ink/65">
          This page doesn't exist. Let's get back on the track.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="btn-primary">
            Go home <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/#programs" className="btn-ghost">
            See the programs
          </Link>
        </div>
      </div>
    </section>
  );
}
