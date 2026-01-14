import React from 'react';

interface AlertProps {
  children: React.ReactNode;
  type?: 'success' | 'error' | 'info';
  className?: string;
}

export function Alert({ children, type = 'info', className = '' }: AlertProps) {
  const typeClass = `alert-${type}`;
  return <div className={`alert ${typeClass} ${className}`}>{children}</div>;
}

