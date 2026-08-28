import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, X, Sun, Moon } from 'lucide-react';
import logo from '../assets/logo1.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'FTC Robotics', path: '/ftc' },
    { name: 'About Us', path: '/about' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Insights', path: '/blogs' },
    { name: 'Contact', path: '/contact' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-4 left-0 right-0 z-50 max-w-7xl mx-auto px-4">
      <div className="glass-navbar dark:bg-[#1E293B]/90 dark:border-white/10 rounded-full px-6 py-2.5 flex items-center justify-between shadow-premium transition-all duration-300">
        <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <img src={logo} alt="The Curious Creators Logo" className="h-10 sm:h-12 w-auto object-contain" />
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`relative font-heading text-sm font-medium transition-colors duration-300 px-3 py-1 ${
                isActive(link.path) 
                  ? 'text-brand-primary' 
                  : 'text-brand-dark/70 dark:text-white/70 hover:text-brand-primary dark:hover:text-brand-primary'
              }`}
            >
              {link.name}
              {isActive(link.path) && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-primary rounded-full" />
              )}
            </Link>
          ))}
          {user && (
            <Link
              to="/admin"
              className="font-heading text-sm font-semibold text-brand-gold hover:text-brand-gold/80 transition-colors"
            >
              Admin
            </Link>
          )}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full border border-brand-primary/15 hover:border-brand-primary/30 text-brand-dark/70 dark:text-white/70 hover:text-brand-primary dark:hover:text-brand-primary transition-all duration-300"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {user ? (
            <button
              onClick={logout}
              className="px-4 py-2 rounded-full border border-brand-primary/20 text-xs font-semibold text-brand-primary hover:bg-brand-primary hover:text-white transition-all duration-300"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/contact"
              className="px-5 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primary/95 hover:shadow-premium-hover transition-all duration-300"
            >
              Join Us
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full border border-brand-primary/15 text-brand-dark/70 dark:text-white/70 hover:text-brand-primary transition-all"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-brand-dark dark:text-white focus:outline-none"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden mt-2 glass-panel dark:bg-[#1E293B]/95 dark:border-white/10 rounded-premium p-6 flex flex-col gap-4 shadow-premium">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`font-heading text-base font-semibold py-2 border-b border-brand-primary/5 dark:border-white/5 ${
                isActive(link.path) ? 'text-brand-primary' : 'text-brand-dark/80 dark:text-white/80'
              }`}
            >
              {link.name}
            </Link>
          ))}
          {user && (
            <Link
              to="/admin"
              onClick={() => setIsOpen(false)}
              className="font-heading text-base font-semibold py-2 text-brand-gold border-b border-brand-primary/5 dark:border-white/5"
            >
              Admin Dashboard
            </Link>
          )}
          {user ? (
            <button
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
              className="mt-2 w-full py-3 rounded-full bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="mt-2 w-full py-3 rounded-full bg-brand-primary text-white text-center text-sm font-semibold hover:bg-brand-primary/90 transition-colors"
            >
              Book a Meeting
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
