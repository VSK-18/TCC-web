import React from 'react';
import { motion } from 'framer-motion';

const PremiumCard = ({ children, className = '', onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
      onClick={onClick}
      className={`glass-panel dark:bg-[#1E293B]/75 dark:border-white/10 p-8 rounded-premium shadow-premium hover:shadow-premium-hover border border-brand-primary/10 transition-all duration-300 relative overflow-hidden group ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="absolute top-0 left-0 w-full h-[3px] bg-brand-primary group-hover:bg-brand-gold transition-colors duration-300" />
      
      <div className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full bg-brand-primary/5 group-hover:bg-brand-gold/10 transition-colors duration-300 blur-xl pointer-events-none" />

      {children}
    </motion.div>
  );
};

export default PremiumCard;
