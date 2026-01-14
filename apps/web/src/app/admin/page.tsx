'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { Card, Button } from '@ipad-app/ui';
import { useAuth } from '@/lib/auth';

export default function AdminPage() {
  const router = useRouter();
  const { user, requireAuth } = useAuth();

  useEffect(() => {
    requireAuth();
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return null;
  }

  const categories = [
    { name: 'type', label: 'Type' },
    { name: 'generation', label: 'Generatie' },
    { name: 'grading', label: 'Grading' },
    { name: 'storage', label: 'Opslag' },
    { name: 'managementStatus', label: 'Beheerstatus' },
    { name: 'supplier', label: 'Leverancier' },
    { name: 'damage-codes', label: 'Schadecodes' },
  ];

  return (
    <Layout>
      <div className="container">
        <h1 className="text-white mb-4">admin</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          {categories.map((cat) => (
            <Card key={cat.name}>
              <h3>{cat.label}</h3>
              <Button
                onClick={() => router.push(`/admin/options/${cat.name}`)}
                style={{ width: '100%', marginTop: '1rem' }}
              >
                beheer
              </Button>
            </Card>
          ))}
          <Card>
            <h3>gebruikers</h3>
            <Button
              onClick={() => router.push('/admin/users')}
              style={{ width: '100%', marginTop: '1rem' }}
            >
              beheer
            </Button>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

