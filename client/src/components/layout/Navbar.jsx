import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { navLinks } from '../../data/site';
import Logo from '../ui/Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the phone menu whenever the route changes.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = user ? [...navLinks, { name: 'Admin', path: '/admin' }] : navLinks;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Main"
        className={`mx-auto flex max-w-site items-center justify-between rounded-full border py-2 pl-4 pr-2 transition-all duration-500 sm:pl-5 ${
          scrolled || open
            ? 'glass-navbar border-brand-navy/10 shadow-premium'
            : 'border-transparent bg-transparent'
        }`}
      >
        <Link to="/" className="rounded-lg py-1" aria-label="The Curious Creators, home">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `relative block rounded-full px-3.5 py-2 font-heading text-[14px] font-medium transition-colors ${
                    isActive ? 'text-brand-navy' : 'text-brand-ink/65 hover:text-brand-navy'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-brand-navy/[0.07]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    {link.name}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user ? (
            <button type="button" onClick={logout} className="btn-ghost hidden min-h-[42px] px-5 text-sm lg:inline-flex">
              Log out
            </button>
          ) : (
            <Link to="/contact" className="btn-primary hidden min-h-[42px] px-5 text-sm sm:inline-flex">
              Join Us <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-brand-navy hover:bg-brand-navy/5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="glass-navbar mx-auto mt-2 max-w-site rounded-3xl border border-brand-navy/10 p-3 shadow-premium lg:hidden"
          >
            <ul className="flex flex-col">
              {links.map((link, i) => (
                <motion.li
                  key={link.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i }}
                >
                  <NavLink
                    to={link.path}
                    end={link.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-2xl px-4 py-3.5 font-heading text-lg font-semibold ${
                        isActive ? 'bg-brand-navy/[0.06] text-brand-navy' : 'text-brand-ink/75'
                      }`
                    }
                  >
                    {link.name}
                    <ArrowRight className="h-4 w-4 opacity-40" aria-hidden="true" />
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            {user ? (
              <button type="button" onClick={logout} className="btn-ghost mt-2 w-full">
                Log out
              </button>
            ) : (
              <Link to="/contact" className="btn-primary mt-2 w-full">
                Book a Meeting
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
