import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', onClick, ...props }) => {
  return (
    <motion.div 
      whileHover={onClick ? { y: -3, scale: 1.015 } : undefined}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      className={`glass-panel p-6 ${onClick ? 'cursor-pointer hover:border-slate-700/60 hover:shadow-black/30' : ''} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;

