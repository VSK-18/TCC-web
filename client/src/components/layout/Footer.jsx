import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import logo from '../../assets/logo1.png';
import { navLinks, site } from '../../data/site';
import { programs } from '../../data/home';
import Spark from '../ui/Spark';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-brand-navy text-white">
      <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-60" />
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full text-brand-gold/40" preserveAspectRatio="none" viewBox="0 0 1200 40" aria-hidden="true">
        <path d="M0 8 H380 L404 32 H760 L784 8 H1200" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="404" cy="32" r="3.5" fill="currentColor" />
        <circle cx="784" cy="8" r="3.5" fill="currentColor" />
      </svg>

      <div className="relative mx-auto grid max-w-site gap-12 px-5 pb-12 pt-20 sm:px-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-3 xl:col-span-4">
          <Link to="/" className="inline-block rounded-2xl bg-brand-paper p-3 shadow-premium" aria-label="The Curious Creators, home">
            <img src={logo} alt="The Curious Creators" width="632" height="479" className="h-24 w-auto" loading="lazy" />
          </Link>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/70">
            Empowering the next generation of innovators through hands-on STEM Education, Robotics, Artificial
            Intelligence, and Design Thinking.
          </p>
          <p className="mt-6 flex items-center gap-3 font-heading text-3xl font-bold italic text-brand-gold">
            <Spark className="h-5 w-5" /> {site.mantra}
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <h2 className="mono-label text-brand-secondary">Explore</h2>
          <ul className="mt-5 space-y-3 text-[15px]">
            {navLinks.map((link) => (
              <li key={link.path}>
                <Link to={link.path} className="text-white/75 transition-colors hover:text-brand-gold">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="mono-label text-brand-secondary">Core Labs</h2>
          <ul className="mt-5 space-y-3 text-[15px]">
            {programs.slice(0, 8).map((p) => (
              <li key={p.title}>
                <Link
                  to={`/contact?form=register&program=${encodeURIComponent(p.title)}`}
                  className="text-white/75 transition-colors hover:text-brand-gold"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4 xl:col-span-3">
          <h2 className="mono-label text-brand-secondary">Contact</h2>
          <ul className="mt-5 space-y-4 text-[15px] text-white/75">
            <li>
              <a href={`mailto:${site.email}`} className="flex items-center gap-3 transition-colors hover:text-brand-gold">
                <Mail className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" /> {site.email}
              </a>
            </li>
            {site.phone && (
              <li>
                <a href={`tel:${site.phone.replace(/\s+/g, '')}`} className="flex items-center gap-3 transition-colors hover:text-brand-gold">
                  <Phone className="h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" /> {site.phone}
                </a>
              </li>
            )}
            <li className="flex items-start gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-secondary" aria-hidden="true" />
              <span>{site.address ? `${site.address}, ${site.city}` : site.city}</span>
            </li>
          </ul>
          <Link to="/contact" className="btn-gold mt-7 min-h-[44px] whitespace-nowrap px-6 text-sm">
            Start the conversation
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-site flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-white/50 sm:flex-row sm:px-8">
          <span>© {year} The Curious Creators. All Rights Reserved.</span>
          <span className="flex items-center gap-2">
            <Spark className="h-3 w-3 text-brand-gold" /> Designed for Future Innovators
          </span>
        </div>
      </div>
    </footer>
  );
}
