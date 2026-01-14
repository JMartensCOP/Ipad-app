import React from 'react';

interface CardProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
}

export function Card({ children, header, className = '' }: CardProps) {
  return (
    <div className={`card ${className}`}>
      {header && <div className="card-header">{header}</div>}
      {children}
    </div>
  );
}

