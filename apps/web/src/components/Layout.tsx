'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Button } from '@ipad-app/ui';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { logout, user } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
  };

  return (
    <div>
      <nav
        style={{
          backgroundColor: 'rgba(0, 19, 43, 0.9)',
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderBottom: '2px solid rgba(133, 211, 146, 0.2)',
        }}
      >
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <h3
            className="text-white"
            style={{ cursor: 'pointer', margin: 0 }}
            onClick={() => router.push('/dashboard')}
          >
            ipad registratie
          </h3>
          {user?.role === 'admin' && (
            <Button
              variant="secondary"
              onClick={() => router.push('/admin')}
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              admin
            </Button>
          )}
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span className="text-white" style={{ fontSize: '0.875rem' }}>
            {user?.email}
          </span>
          <Button variant="secondary" onClick={handleLogout}>
            uitloggen
          </Button>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}

