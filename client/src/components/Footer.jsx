import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Sparkles } from 'lucide-react';
import logo from '../assets/logo1.png';

const Footer = () => {
  return (
    <footer className="bg-brand-dark text-white pt-20 pb-10 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-brand-primary rounded-full filter blur-[100px]" />
        <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-brand-secondary rounded-full filter blur-[150px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/10 pb-16">
        <div className="flex flex-col gap-6">
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <img src={logo} alt="The Curious Creators Logo" className="h-12 w-auto object-contain bg-white/5 p-1 rounded-lg" />
          </Link>
          <p className="text-white/70 text-sm leading-relaxed max-w-sm">
            Empowering the next generation of innovators through hands-on STEM Education, Robotics, Artificial Intelligence, and Design Thinking.
          </p>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-widest text-brand-secondary font-semibold font-heading">Brand Mantra</span>
            <span className="text-2xl font-bold font-heading italic text-brand-beige">Be Curious.</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="font-heading font-semibold text-lg text-brand-secondary">Explore</h4>
          <ul className="flex flex-col gap-3 text-sm text-white/70">
            <li><Link to="/" className="hover:text-brand-secondary transition-colors">Home</Link></li>
            <li><Link to="/ftc" className="hover:text-brand-secondary transition-colors">FIRST Tech Challenge</Link></li>
            <li><Link to="/about" className="hover:text-brand-secondary transition-colors">About Our Journey</Link></li>
            <li><Link to="/gallery" className="hover:text-brand-secondary transition-colors">Pinterest Gallery</Link></li>
            <li><Link to="/blogs" className="hover:text-brand-secondary transition-colors">Insights & Articles</Link></li>
            <li><Link to="/contact" className="hover:text-brand-secondary transition-colors">Connect with Us</Link></li>
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="font-heading font-semibold text-lg text-brand-secondary">Core Labs</h4>
          <ul className="flex flex-col gap-3 text-sm text-white/70">
            <li>STEM Explorer</li>
            <li>Robotics & Coding</li>
            <li>Artificial Intelligence</li>
            <li>Competitive Robotics</li>
            <li>CAD & 3D Design</li>
            <li>Weekend Innovation Club</li>
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="font-heading font-semibold text-lg text-brand-secondary">Contact Headquarters</h4>
          <ul className="flex flex-col gap-3 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>info@thecuriouscreators.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>+91 98765 43210</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-brand-secondary shrink-0 mt-1" />
              <span>302, Innovation Towers, Technology District, Bangalore, India</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40">
        <span>© {new Date().getFullYear()} The Curious Creators. All Rights Reserved.</span>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-gold animate-pulse" />
          <span>Designed for Future Innovators</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
