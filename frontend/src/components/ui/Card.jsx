import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hover = false,
  glass = false,
  padding = 'default',
  onClick,
  animate = false,
  delay = 0,
}) => {
  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    default: 'p-6',
    lg: 'p-8',
  };

  const base = glass
    ? `card-glass ${paddings[padding]}`
    : `card ${paddings[padding]}`;

  const content = (
    <div
      className={`${base} ${hover ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay, ease: 'easeOut' }}
        className={`${base} ${hover ? 'cursor-pointer' : ''} ${className}`}
        onClick={onClick}
        whileHover={hover ? { y: -2 } : {}}
      >
        {children}
      </motion.div>
    );
  }

  return content;
};

// Stat Card variant
export const StatCard = ({ title, value, icon, iconBg = 'bg-primary-100', iconColor = 'text-primary-600', change, isLoading }) => {
  return (
    <Card animate className="stat-card">
      <div className={`stat-icon ${iconBg}`}>
        <span className={iconColor}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate">{title}</p>
        {isLoading ? (
          <div className="skeleton h-7 w-20 mt-1 rounded-lg" />
        ) : (
          <p className="font-heading font-bold text-2xl text-primary-950 dark:text-white mt-0.5">{value}</p>
        )}
        {change !== undefined && !isLoading && (
          <p className={`text-xs font-medium mt-0.5 ${change >= 0 ? 'text-success-500' : 'text-danger-500'}`}>
            {change >= 0 ? '+' : ''}{change}% this month
          </p>
        )}
      </div>
    </Card>
  );
};

export default Card;
