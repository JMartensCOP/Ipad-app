import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'iPad Registratie App',
  description: 'Productieklare webapp voor iPad registratie en beheer',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}

