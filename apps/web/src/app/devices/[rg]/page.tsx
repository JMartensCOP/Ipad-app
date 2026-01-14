'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { Input, Select, Button, Card, Alert, Badge } from '@ipad-app/ui';
import { api, Device, OptionCategory, DamageCode } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function DeviceDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, requireAuth } = useAuth();

  const rgCode = params.rg as string;
  const [device, setDevice] = useState<Device | null>(null);
  const [options, setOptions] = useState<OptionCategory[]>([]);
  const [damageCodes, setDamageCodes] = useState<DamageCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    type: '',
    generation: '',
    grading: '',
    storage: '',
    managementStatus: '',
    supplier: '',
    hasDamage: false,
    damageCodes: [] as string[],
  });

  useEffect(() => {
    requireAuth();
    loadData();
  }, [rgCode]);

  const loadData = async () => {
    try {
      const [deviceData, opts, damages] = await Promise.all([
        api.getDevice(rgCode),
        api.getOptions(),
        api.getDamageCodes(),
      ]);
      setDevice(deviceData);
      setOptions(opts);
      setDamageCodes(damages.filter((d) => d.active));

      setFormData({
        type: deviceData.type,
        generation: deviceData.generation.toString(),
        grading: deviceData.grading,
        storage: deviceData.storage,
        managementStatus: deviceData.managementStatus,
        supplier: deviceData.supplier,
        hasDamage: deviceData.damageCodes.length > 0,
        damageCodes: deviceData.damageCodes,
      });
    } catch (err: any) {
      setError(err.message || 'Fout bij laden device');
    } finally {
      setLoading(false);
    }
  };

  const getOptionsForCategory = (categoryName: string) => {
    const category = options.find((c) => c.name === categoryName);
    return (
      category?.options
        .filter((o) => o.active)
        .map((o) => ({ value: o.value, label: o.label || o.value })) || []
    );
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const data = {
        type: formData.type,
        generation: parseInt(formData.generation),
        grading: formData.grading,
        storage: formData.storage,
        managementStatus: formData.managementStatus,
        supplier: formData.supplier,
        damageCodes: formData.hasDamage ? formData.damageCodes : [],
      };

      const updated = await api.updateDevice(rgCode, data);
      setDevice(updated);
      setIsEditing(false);
      setSuccess('Device bijgewerkt');
    } catch (err: any) {
      setError(err.message || 'Fout bij bijwerken device');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = async () => {
    if (!device) return;
    try {
      await api.logPrint(device.rgCode);
      window.open(`/print/${device.rgCode}`, '_blank');
    } catch (err) {
      console.error('Print log failed:', err);
      window.open(`/print/${device.rgCode}`, '_blank');
    }
  };

  const toggleDamageCode = (code: string) => {
    setFormData((prev) => ({
      ...prev,
      damageCodes: prev.damageCodes.includes(code)
        ? prev.damageCodes.filter((c) => c !== code)
        : [...prev.damageCodes, code],
    }));
  };

  if (loading) {
    return (
      <Layout>
        <div className="container">
          <div className="text-white">Laden...</div>
        </div>
      </Layout>
    );
  }

  if (!device) {
    return (
      <Layout>
        <div className="container">
          <Alert type="error">Device niet gevonden</Alert>
        </div>
      </Layout>
    );
  }

  const canEdit = user?.role === 'operator' || user?.role === 'admin';

  return (
    <Layout>
      <div className="container">
        <h1 className="text-white mb-4">device: {device.rgCode}</h1>

        <Card>
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          {!isEditing ? (
            <div>
              <div className="card-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2>details</h2>
                  {canEdit && (
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <Button variant="secondary" onClick={handlePrint}>
                        print label
                      </Button>
                      <Button onClick={() => setIsEditing(true)}>wijzig</Button>
                    </div>
                  )}
                </div>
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
            </div>
          ) : (
            <div>
              <div className="card-header">
                <h2>wijzig device</h2>
              </div>
              <Select
                label="type"
                value={formData.type}
                onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
                options={getOptionsForCategory('type')}
              />
              <Select
                label="generatie"
                value={formData.generation}
                onChange={(e) => setFormData((prev) => ({ ...prev, generation: e.target.value }))}
                options={getOptionsForCategory('generation')}
              />
              <Select
                label="grading"
                value={formData.grading}
                onChange={(e) => setFormData((prev) => ({ ...prev, grading: e.target.value }))}
                options={getOptionsForCategory('grading')}
              />
              <Select
                label="opslag"
                value={formData.storage}
                onChange={(e) => setFormData((prev) => ({ ...prev, storage: e.target.value }))}
                options={getOptionsForCategory('storage')}
              />
              <Select
                label="beheerstatus"
                value={formData.managementStatus}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, managementStatus: e.target.value }))
                }
                options={getOptionsForCategory('managementStatus')}
              />
              <Select
                label="leverancier"
                value={formData.supplier}
                onChange={(e) => setFormData((prev) => ({ ...prev, supplier: e.target.value }))}
                options={getOptionsForCategory('supplier')}
              />
              <div className="form-group">
                <label className="form-label">
                  <input
                    type="checkbox"
                    checked={formData.hasDamage}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, hasDamage: e.target.checked }))
                    }
                    style={{ marginRight: '0.5rem' }}
                  />
                  is er schade?
                </label>
              </div>
              {formData.hasDamage && (
                <div>
                  <label className="form-label">selecteer schadecodes</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {damageCodes.map((dc) => (
                      <label
                        key={dc.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.5rem 1rem',
                          border: formData.damageCodes.includes(dc.code)
                            ? '2px solid #85d392'
                            : '2px solid rgba(0,0,0,0.1)',
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          backgroundColor: formData.damageCodes.includes(dc.code)
                            ? 'rgba(133, 211, 146, 0.2)'
                            : 'white',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.damageCodes.includes(dc.code)}
                          onChange={() => toggleDamageCode(dc.code)}
                          style={{ marginRight: '0.5rem' }}
                        />
                        {dc.code} {dc.name && `- ${dc.name}`}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <Button variant="secondary" onClick={() => setIsEditing(false)}>
                  annuleren
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? 'opslaan...' : 'opslaan'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}

