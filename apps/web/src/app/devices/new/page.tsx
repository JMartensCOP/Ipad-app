'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { Input, Select, Button, Card, Alert } from '@ipad-app/ui';
import { api, OptionCategory, DamageCode } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { z } from 'zod';

const deviceSchema = z.object({
  rgCode: z.string().min(1, 'RG-code is verplicht'),
  type: z.string().min(1, 'Type is verplicht'),
  generation: z.number().min(2).max(11),
  grading: z.string().min(1, 'Grading is verplicht'),
  storage: z.string().min(1, 'Opslag is verplicht'),
  managementStatus: z.string().min(1, 'Beheerstatus is verplicht'),
  supplier: z.string().min(1, 'Leverancier is verplicht'),
  hasDamage: z.boolean(),
  damageCodes: z.array(z.string()).optional(),
});

export default function NewDevicePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, requireAuth } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [options, setOptions] = useState<OptionCategory[]>([]);
  const [damageCodes, setDamageCodes] = useState<DamageCode[]>([]);

  const [formData, setFormData] = useState({
    rgCode: searchParams.get('rg') || '',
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
    loadOptions();
  }, []);

  const loadOptions = async () => {
    try {
      const [opts, damages] = await Promise.all([
        api.getOptions(),
        api.getDamageCodes(),
      ]);
      setOptions(opts);
      setDamageCodes(damages.filter((d) => d.active));
    } catch (err) {
      setError('Fout bij laden opties');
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

  const handleNext = () => {
    if (step === 1) {
      if (!formData.rgCode || !formData.type || !formData.generation || !formData.grading) {
        setError('Vul alle velden in');
        return;
      }
    } else if (step === 2) {
      if (formData.hasDamage && formData.damageCodes.length === 0) {
        setError('Selecteer minimaal één schadecode');
        return;
      }
    } else if (step === 3) {
      if (!formData.storage || !formData.managementStatus || !formData.supplier) {
        setError('Vul alle velden in');
        return;
      }
    }
    setError('');
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const data = {
        rgCode: formData.rgCode,
        type: formData.type,
        generation: parseInt(formData.generation),
        grading: formData.grading,
        storage: formData.storage,
        managementStatus: formData.managementStatus,
        supplier: formData.supplier,
        damageCodes: formData.hasDamage ? formData.damageCodes : [],
      };

      const device = await api.createDevice(data);
      router.push(`/devices/${device.rgCode}`);
    } catch (err: any) {
      setError(err.message || 'Fout bij aanmaken device');
    } finally {
      setLoading(false);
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

  if (!user || (user.role !== 'operator' && user.role !== 'admin')) {
    return null;
  }

  return (
    <Layout>
      <div className="container">
        <h1 className="text-white mb-4">nieuwe ipad maken</h1>

        <Card>
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  style={{
                    flex: 1,
                    height: '4px',
                    backgroundColor: s <= step ? '#85d392' : 'rgba(255,255,255,0.2)',
                    borderRadius: '2px',
                  }}
                />
              ))}
            </div>
            <div style={{ textAlign: 'center', color: 'rgba(0, 19, 43, 0.7)' }}>
              Stap {step} van 4
            </div>
          </div>

          {error && <Alert type="error">{error}</Alert>}

          {step === 1 && (
            <div>
              <h3>basis informatie</h3>
              <Input
                label="rg-code"
                value={formData.rgCode}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, rgCode: e.target.value.toUpperCase() }))
                }
                required
              />
              <Select
                label="type"
                value={formData.type}
                onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
                options={getOptionsForCategory('type')}
                required
              />
              <Select
                label="generatie"
                value={formData.generation}
                onChange={(e) => setFormData((prev) => ({ ...prev, generation: e.target.value }))}
                options={getOptionsForCategory('generation')}
                required
              />
              <Select
                label="grading"
                value={formData.grading}
                onChange={(e) => setFormData((prev) => ({ ...prev, grading: e.target.value }))}
                options={getOptionsForCategory('grading')}
                required
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <h3>schade</h3>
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
                  <label className="form-label">selecteer schadecodes (minimaal 1)</label>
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
            </div>
          )}

          {step === 3 && (
            <div>
              <h3>opslag en beheer</h3>
              <Select
                label="opslag"
                value={formData.storage}
                onChange={(e) => setFormData((prev) => ({ ...prev, storage: e.target.value }))}
                options={getOptionsForCategory('storage')}
                required
              />
              <Select
                label="beheerstatus"
                value={formData.managementStatus}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, managementStatus: e.target.value }))
                }
                options={getOptionsForCategory('managementStatus')}
                required
              />
              <Select
                label="leverancier"
                value={formData.supplier}
                onChange={(e) => setFormData((prev) => ({ ...prev, supplier: e.target.value }))}
                options={getOptionsForCategory('supplier')}
                required
              />
            </div>
          )}

          {step === 4 && (
            <div>
              <h3>overzicht</h3>
              <div style={{ marginBottom: '1rem' }}>
                <strong>RG-code:</strong> {formData.rgCode}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Type:</strong> {formData.type} | <strong>Generatie:</strong>{' '}
                {formData.generation} | <strong>Grading:</strong> {formData.grading}
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Opslag:</strong> {formData.storage} | <strong>Beheerstatus:</strong>{' '}
                {formData.managementStatus} | <strong>Leverancier:</strong> {formData.supplier}
              </div>
              {formData.hasDamage && formData.damageCodes.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Schadecodes:</strong> {formData.damageCodes.join(', ')}
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            {step > 1 && (
              <Button variant="secondary" onClick={handleBack}>
                terug
              </Button>
            )}
            {step < 4 ? (
              <Button onClick={handleNext}>volgende</Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? 'aanmaken...' : 'aanmaken'}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
}

