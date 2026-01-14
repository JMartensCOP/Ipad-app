'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { Input, Select, Button, Card, Alert } from '@ipad-app/ui';
import { api, User } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function UsersPage() {
  const router = useRouter();
  const { user, requireAuth } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'viewer' as 'viewer' | 'operator' | 'admin',
  });

  useEffect(() => {
    requireAuth();
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else {
      loadUsers();
    }
  }, []);

  const loadUsers = async () => {
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Fout bij laden gebruikers');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    setError('');
    setSuccess('');

    if (!formData.email || !formData.password) {
      setError('Email en wachtwoord zijn verplicht');
      return;
    }

    try {
      await api.createUser(formData);
      setSuccess('Gebruiker aangemaakt');
      setIsCreating(false);
      setFormData({ email: '', password: '', role: 'viewer' });
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'Fout bij aanmaken gebruiker');
    }
  };

  const handleUpdate = async (id: string) => {
    setError('');
    setSuccess('');

    try {
      const updateData: any = { role: formData.role };
      if (formData.email) updateData.email = formData.email;
      if (formData.password) updateData.password = formData.password;

      await api.updateUser(id, updateData);
      setSuccess('Gebruiker bijgewerkt');
      setEditingId(null);
      setFormData({ email: '', password: '', role: 'viewer' });
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'Fout bij bijwerken gebruiker');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Weet je zeker dat je deze gebruiker wilt verwijderen?')) return;

    try {
      await api.deleteUser(id);
      setSuccess('Gebruiker verwijderd');
      loadUsers();
    } catch (err: any) {
      setError(err.message || 'Fout bij verwijderen gebruiker');
    }
  };

  const startEdit = (userData: User) => {
    setEditingId(userData.id);
    setFormData({
      email: userData.email,
      password: '',
      role: userData.role,
    });
    setIsCreating(false);
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <Layout>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 className="text-white">gebruikers beheer</h1>
          <Button variant="secondary" onClick={() => router.push('/admin')}>
            terug
          </Button>
        </div>

        <Card>
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>gebruikers</h2>
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingId(null);
                setFormData({ email: '', password: '', role: 'viewer' });
              }}
            >
              nieuwe gebruiker
            </Button>
          </div>

          {(isCreating || editingId) && (
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ backgroundColor: 'rgba(133, 211, 146, 0.1)', padding: '1rem', borderRadius: '0.5rem' }}>
                <Card>
                  <h3>{editingId ? 'bewerk gebruiker' : 'nieuwe gebruiker'}</h3>
              <Input
                type="email"
                label="email"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
              <Input
                type="password"
                label={editingId ? 'nieuw wachtwoord (laat leeg om niet te wijzigen)' : 'wachtwoord'}
                value={formData.password}
                onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                required={!editingId}
              />
              <Select
                label="rol"
                value={formData.role}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, role: e.target.value as 'viewer' | 'operator' | 'admin' }))
                }
                options={[
                  { value: 'viewer', label: 'Viewer' },
                  { value: 'operator', label: 'Operator' },
                  { value: 'admin', label: 'Admin' },
                ]}
                required
              />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingId(null);
                    setFormData({ email: '', password: '', role: 'viewer' });
                  }}
                >
                  annuleren
                </Button>
                <Button onClick={() => (editingId ? handleUpdate(editingId) : handleCreate())}>
                  {editingId ? 'opslaan' : 'aanmaken'}
                </Button>
              </div>
                </Card>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {users.map((u) => (
              <div
                key={u.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '0.5rem',
                }}
              >
                <div>
                  <strong>{u.email}</strong>
                  <span style={{ marginLeft: '1rem', color: '#666', fontSize: '0.875rem' }}>
                    {u.role}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Button variant="secondary" onClick={() => startEdit(u)} style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                    bewerk
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(u.id)}
                    style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                  >
                    verwijder
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </Layout>
  );
}

