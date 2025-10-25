import React from 'react';

export const Button = ({ className = '', variant = 'primary', children, ...props }) => {
  const base = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600',
    outline: 'border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 focus-visible:ring-blue-600',
    ghost: 'bg-transparent text-gray-900 hover:bg-gray-50 focus-visible:ring-blue-600',
  };
  const sizing = 'h-10 px-4 py-2';
  return (
    <button className={`${base} ${variants[variant] || variants.primary} ${sizing} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default Button;









