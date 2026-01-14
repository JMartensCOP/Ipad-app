'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Barcode from 'react-barcode';
import { api, Device } from '@/lib/api';

export default function PrintPage() {
  const params = useParams();
  const rgCode = params.rg as string;
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDevice();
  }, [rgCode]);

  useEffect(() => {
    if (device) {
      // Auto-print when page loads
      window.print();
    }
  }, [device]);

  const loadDevice = async () => {
    try {
      const data = await api.getDevice(rgCode);
      setDevice(data);
    } catch (err) {
      console.error('Error loading device:', err);
    } finally {
      setLoading(false);
    }
  };

  // Format device info with dashes (e.g., Type-Generation-Grading-Storage-Beheerstatus-DamageCode1-DamageCode2)
  const formatDeviceInfo = (device: Device) => {
    const parts = [
      device.type,
      device.generation.toString(),
      device.grading,
      device.storage,
      device.managementStatus,
    ];
    
    // Add damage codes if they exist
    if (device.damageCodes && device.damageCodes.length > 0) {
      parts.push(...device.damageCodes);
    }
    
    return parts.join('-');
  };

  if (loading) {
    return <div>Laden...</div>;
  }

  if (!device) {
    return <div>Device niet gevonden</div>;
  }

  const deviceInfo = formatDeviceInfo(device);

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: 51mm 26mm;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
          }
          * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}} />
      <div
        style={{
          width: '51mm',
          height: '26mm',
          padding: '1mm 2mm',
          backgroundColor: 'white',
          fontFamily: 'Arial, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxSizing: 'border-box',
          pageBreakInside: 'avoid',
          breakInside: 'avoid',
          overflow: 'hidden',
        }}
      >
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '16mm',
          width: '100%',
        }}>
          <Barcode
            value={device.rgCode}
            format="CODE128"
            width={1.5}
            height={22}
            fontSize={0}
            displayValue={false}
          />
        </div>
        <div
          style={{
            fontSize: '9pt',
            fontWeight: 'bold',
            textAlign: 'center',
            letterSpacing: '0.5px',
            lineHeight: '1',
            height: '7mm',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            width: '100%',
            paddingTop: '0.5mm',
          }}
        >
          {deviceInfo}
        </div>
      </div>
    </>
  );
}

