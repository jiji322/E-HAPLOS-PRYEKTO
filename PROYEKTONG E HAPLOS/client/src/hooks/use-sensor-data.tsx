import { useState, useEffect } from 'react';
import { SensorData, BluetoothService, createBluetoothService } from '@/lib/bluetooth';

interface UseSensorDataReturn {
  sensorData: SensorData;
  bluetoothStatus: 'disconnected' | 'connecting' | 'connected';
  fsrActive: boolean;
  eisActive: boolean;
  connectDevice: () => Promise<void>;
  disconnectDevice: () => void;
  bluetoothService: BluetoothService;
}

const initialSensorData: SensorData = {
  fsr1: 0,
  fsr2: 0,
  totalPressure: 0,
  zReal: 0,
  zImaginary: 0,
  zMagnitude: 0,
  diagnosis: 'Awaiting sensor data...',
  eisFrequencyData: []
};

export function useSensorData(): UseSensorDataReturn {
  const [sensorData, setSensorData] = useState<SensorData>(initialSensorData);
  const [bluetoothStatus, setBluetoothStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [bluetoothService] = useState(() => createBluetoothService());

  const fsrActive = sensorData.fsr1 > 1 && sensorData.fsr2 > 1;
  const eisActive = fsrActive; // EIS is active when FSR is active

  const connectDevice = async () => {
    setBluetoothStatus('connecting');
    
    try {
      const success = await bluetoothService.connect();
      if (success) {
        setBluetoothStatus('connected');
        bluetoothService.onDataReceived((data) => {
          setSensorData(data);
        });
      } else {
        setBluetoothStatus('disconnected');
      }
    } catch (error) {
      console.error('Connection failed:', error);
      setBluetoothStatus('disconnected');
    }
  };

  const disconnectDevice = () => {
    bluetoothService.disconnect();
    setBluetoothStatus('disconnected');
    setSensorData(initialSensorData);
  };

  useEffect(() => {
    return () => {
      bluetoothService.disconnect();
    };
  }, [bluetoothService]);

  return {
    sensorData,
    bluetoothStatus,
    fsrActive,
    eisActive,
    connectDevice,
    disconnectDevice,
    bluetoothService
  };
}
