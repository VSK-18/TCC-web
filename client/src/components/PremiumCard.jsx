import { motion } from 'motion/react';

// A white notebook sheet that lifts on hover, with a gold edge that lights up.
// Also used by the admin dashboard.
export default function PremiumCard({ children, className = '', onClick, as = 'div' }) {
  const Component = motion[as] ?? motion.div;
  return (
    <Component
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-premium border border-brand-navy/10 bg-white p-7 shadow-sheet transition-shadow duration-300 hover:shadow-premium-hover ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-brand-gold transition-transform duration-500 group-hover:scale-x-100" />
      {children}
    </Component>
  );
}
