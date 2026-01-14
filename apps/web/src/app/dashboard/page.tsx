'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { Input, Button, Card, Alert, Badge } from '@ipad-app/ui';
import { api, Device } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function DashboardPage() {
  const [rgCode, setRgCode] = useState('');
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    // Check for token immediately on mount
    const token = localStorage.getItem('token');
    if (!token && !authLoading) {
      router.push('/login');
      return;
    }

    // Redirect to login if not authenticated after auth check completes
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    // Auto-focus search input only once when user is available
    if (user && !searchFocused) {
      const timer = setTimeout(() => {
        const input = document.getElementById('rg-input');
        if (input) {
          input.focus();
          setSearchFocused(true);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [authLoading, user, router]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!rgCode.trim()) return;

    setHasSearched(true);
    setLoading(true);
    setError('');
    setDevice(null);

    try {
      const result = await api.getDevice(rgCode.trim());
      setDevice(result);
    } catch (err: any) {
      if (err.message.includes('404') || err.message.includes('not found')) {
        // Device not found - show option to create new
        setDevice(null);
        setError('');
      } else {
        setError(err.message || 'Fout bij zoeken');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    router.push(`/devices/new?rg=${encodeURIComponent(rgCode)}`);
  };

  const handleEdit = () => {
    router.push(`/devices/${device?.rgCode}`);
  };

  const handlePrint = async () => {
    if (!device) return;
    try {
      await api.logPrint(device.rgCode);
      window.open(`/print/${device.rgCode}`, '_blank');
    } catch (err) {
      console.error('Print log failed:', err);
      // Still open print page even if logging fails
      window.open(`/print/${device.rgCode}`, '_blank');
    }
  };

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <div className="text-white">Laden...</div>
      </div>
    );
  }

  // Redirect if not authenticated - show loading while redirecting
  if (!user) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <div className="text-white">Doorverwijzen naar login...</div>
      </div>
    );
  }

  return (
    <Layout>
      <div className="container">
        <h1 className="text-white mb-4">dashboard</h1>

        <Card>
          <form onSubmit={handleSearch}>
            <Input
              id="rg-input"
              label="rg-code"
              value={rgCode}
              onChange={(e) => setRgCode(e.target.value.toUpperCase())}
              placeholder="Scan of voer RG-code in"
              autoFocus
              required
            />
            <Button type="submit" disabled={loading}>
              {loading ? 'zoeken...' : 'zoeken'}
            </Button>
          </form>
        </Card>

        {error && (
          <Alert type="error" className="mt-2">
            {error}
          </Alert>
        )}

        {device ? (
          <Card>
            <div className="card-header">
              <h2>device gevonden</h2>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>RG-code:</strong> {device.rgCode}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Type:</strong> {device.type} | <strong>Generatie:</strong>{' '}
              {device.generation} | <strong>Grading:</strong> {device.grading}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Opslag:</strong> {device.storage} | <strong>Beheerstatus:</strong>{' '}
              {device.managementStatus} | <strong>Leverancier:</strong> {device.supplier}
            </div>
            {device.damageCodes && device.damageCodes.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <strong>Schadecodes:</strong>{' '}
                {device.damageCodes.map((code) => (
                  <Badge key={code} className="ml-1">
                    {code}
                  </Badge>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              {(user.role === 'operator' || user.role === 'admin') && (
                <>
                  <Button onClick={handlePrint}>print label</Button>
                  <Button variant="secondary" onClick={handleEdit}>
                    wijzig
                  </Button>
                </>
              )}
            </div>
          </Card>
        ) : !loading && hasSearched && rgCode && !error && !device ? (
          <Card>
            <div className="card-header">
              <h2>device niet gevonden</h2>
            </div>
            <p>Er is geen device gevonden met RG-code: {rgCode}</p>
            {(user.role === 'operator' || user.role === 'admin') && (
              <Button onClick={handleCreateNew} className="mt-2">
                nieuwe ipad maken
              </Button>
            )}
          </Card>
        ) : null}
      </div>
    </Layout>
  );
}

