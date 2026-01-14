'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { Input, Button, Card, Alert, Select } from '@ipad-app/ui';
import { api, OptionCategory, Option, DamageCode } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function OptionsPage() {
  const router = useRouter();
  const params = useParams();
  const category = params.category as string;
  const { user, requireAuth } = useAuth();

  const [categoryData, setCategoryData] = useState<OptionCategory | null>(null);
  const [damageCodes, setDamageCodes] = useState<DamageCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState({
    value: '',
    label: '',
    active: true,
    sortOrder: 0,
  });

  useEffect(() => {
    requireAuth();
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    } else {
      loadData();
    }
  }, [category]);

  const loadData = async () => {
    try {
      if (category === 'damage-codes') {
        const codes = await api.getDamageCodes();
        setDamageCodes(codes);
      } else {
        const data = await api.getCategory(category);
        setCategoryData(data);
      }
    } catch (err: any) {
      setError(err.message || 'Fout bij laden');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    setError('');
    setSuccess('');

    try {
      if (category === 'damage-codes') {
        await api.createDamageCode({
          code: formData.value,
          name: formData.label || undefined,
          active: formData.active,
          sortOrder: formData.sortOrder,
        });
      } else {
        await api.createOption(category, {
          value: formData.value,
          label: formData.label || undefined,
          active: formData.active,
          sortOrder: formData.sortOrder,
        });
      }
      setSuccess('Optie aangemaakt');
      setIsCreating(false);
      setFormData({ value: '', label: '', active: true, sortOrder: 0 });
      loadData();
    } catch (err: any) {
      setError(err.message || 'Fout bij aanmaken');
    }
  };

  const handleUpdate = async (id: string) => {
    setError('');
    setSuccess('');

    try {
      if (category === 'damage-codes') {
        await api.updateDamageCode(id, {
          name: formData.label || undefined,
          active: formData.active,
          sortOrder: formData.sortOrder,
        });
      } else {
        await api.updateOption(category, id, {
          label: formData.label || undefined,
          active: formData.active,
          sortOrder: formData.sortOrder,
        });
      }
      setSuccess('Optie bijgewerkt');
      setEditingId(null);
      setFormData({ value: '', label: '', active: true, sortOrder: 0 });
      loadData();
    } catch (err: any) {
      setError(err.message || 'Fout bij bijwerken');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Weet je zeker dat je deze optie wilt verwijderen?')) return;

    try {
      if (category === 'damage-codes') {
        await api.deleteDamageCode(id);
      } else {
        await api.deleteOption(category, id);
      }
      setSuccess('Optie verwijderd');
      loadData();
    } catch (err: any) {
      setError(err.message || 'Fout bij verwijderen');
    }
  };

  const startEdit = (item: Option | DamageCode) => {
    setEditingId(item.id);
    setFormData({
      value: 'value' in item ? item.value : item.code,
      label: ('label' in item ? item.label : item.name) || '',
      active: item.active,
      sortOrder: item.sortOrder,
    });
    setIsCreating(false);
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  const items = category === 'damage-codes' ? damageCodes : categoryData?.options || [];
  const displayName = category === 'damage-codes' ? 'Schadecodes' : categoryData?.displayName || category;

  return (
    <Layout>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 className="text-white">{displayName} beheer</h1>
          <Button variant="secondary" onClick={() => router.push('/admin')}>
            terug
          </Button>
        </div>

        <Card>
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2>opties</h2>
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingId(null);
                setFormData({ value: '', label: '', active: true, sortOrder: 0 });
              }}
            >
              nieuwe optie
            </Button>
          </div>

          {(isCreating || editingId) && (
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ backgroundColor: 'rgba(133, 211, 146, 0.1)', padding: '1rem', borderRadius: '0.5rem' }}>
                <Card>
                  <h3>{editingId ? 'bewerk optie' : 'nieuwe optie'}</h3>
              <Input
                label={category === 'damage-codes' ? 'code' : 'waarde'}
                value={formData.value}
                onChange={(e) => setFormData((prev) => ({ ...prev, value: e.target.value.toUpperCase() }))}
                disabled={!!editingId}
                required
              />
              <Input
                label="label (optioneel)"
                value={formData.label}
                onChange={(e) => setFormData((prev) => ({ ...prev, label: e.target.value }))}
              />
              <Input
                type="number"
                label="sorteervolgorde"
                value={formData.sortOrder.toString()}
                onChange={(e) => setFormData((prev) => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
              />
              <div className="form-group">
                <label className="form-label">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData((prev) => ({ ...prev, active: e.target.checked }))}
                    style={{ marginRight: '0.5rem' }}
                  />
                  actief
                </label>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingId(null);
                    setFormData({ value: '', label: '', active: true, sortOrder: 0 });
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
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '0.5rem',
                  backgroundColor: item.active ? 'white' : 'rgba(0,0,0,0.05)',
                }}
              >
                <div>
                  <strong>{'value' in item ? item.value : item.code}</strong>
                  {('label' in item ? item.label : item.name) ? ` - ${'label' in item ? item.label : item.name}` : ''}
                  {!item.active && <span style={{ marginLeft: '1rem', color: '#999' }}>(inactief)</span>}
                  <span style={{ marginLeft: '1rem', color: '#666', fontSize: '0.875rem' }}>
                    volgorde: {item.sortOrder}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Button variant="secondary" onClick={() => startEdit(item)} style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                    bewerk
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(item.id)}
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

