// Web Bluetooth API type declarations
declare global {
  interface Navigator {
    bluetooth?: {
      requestDevice(options: {
        filters?: Array<{ name?: string; namePrefix?: string }>;
        optionalServices?: string[];
      }): Promise<BluetoothDevice>;
    };
  }

  interface BluetoothDevice {
    name?: string;
    gatt?: BluetoothRemoteGATTServer;
  }

  interface BluetoothRemoteGATTServer {
    connected: boolean;
    connect(): Promise<BluetoothRemoteGATTServer>;
    disconnect(): void;
    getPrimaryService(service: string): Promise<BluetoothRemoteGATTService>;
  }

  interface BluetoothRemoteGATTService {
    getCharacteristic(characteristic: string): Promise<BluetoothRemoteGATTCharacteristic>;
  }

  interface BluetoothRemoteGATTCharacteristic extends EventTarget {
    value?: DataView;
    startNotifications(): Promise<BluetoothRemoteGATTCharacteristic>;
  }
}

export interface EISFrequencyPoint {
  frequency: number;
  impedance: number;
  phase: number;
}

export interface SensorData {
  fsr1: number;
  fsr2: number;
  totalPressure: number;
  zReal: number;
  zImaginary: number;
  zMagnitude: number;
  diagnosis: string;
  eisFrequencyData: EISFrequencyPoint[];
}

export interface BluetoothService {
  connect(): Promise<boolean>;
  disconnect(): void;
  isConnected(): boolean;
  onDataReceived(callback: (data: SensorData) => void): void;
}

export class WebBluetoothService implements BluetoothService {
  private device: BluetoothDevice | null = null;
  private server: BluetoothRemoteGATTServer | null = null;
  private characteristic: BluetoothRemoteGATTCharacteristic | null = null;
  private dataCallback: ((data: SensorData) => void) | null = null;
  
  async connect(): Promise<boolean> {
    try {
      if (!navigator.bluetooth) {
        console.error('Web Bluetooth API not supported in this browser');
        throw new Error('Web Bluetooth API not supported. Please use Chrome, Edge, or Opera browser.');
      }

      console.log('Requesting E-HAPLOS device...');
      // Request device specifically for E-HAPLOS
      this.device = await navigator.bluetooth.requestDevice({
        filters: [
          { name: 'E-HAPLOS' },
          { namePrefix: 'E-HAPLOS' },
          { namePrefix: 'ESP32' }
        ],
        optionalServices: [
          '12345678-1234-1234-1234-123456789abc',
          '0000180f-0000-1000-8000-00805f9b34fb' // Battery service as fallback
        ]
      });

      console.log('Device selected:', this.device.name);

      if (!this.device.gatt) {
        throw new Error('GATT not available on selected device');
      }

      console.log('Connecting to GATT server...');
      this.server = await this.device.gatt.connect();
      console.log('GATT server connected');
      
      console.log('Getting E-HAPLOS service...');
      const service = await this.server.getPrimaryService('12345678-1234-1234-1234-123456789abc');
      console.log('Service found');
      
      console.log('Getting characteristic...');
      this.characteristic = await service.getCharacteristic('87654321-4321-4321-4321-cba987654321');
      console.log('Characteristic found');
      
      // Start notifications
      console.log('Starting notifications...');
      await this.characteristic.startNotifications();
      this.characteristic.addEventListener('characteristicvaluechanged', this.handleDataReceived.bind(this));
      
      console.log('E-HAPLOS device connected successfully!');
      return true;
    } catch (error) {
      console.error('E-HAPLOS Bluetooth connection failed:', error);
      const btError = error as { name?: string; message?: string };
      if (btError.name === 'NotFoundError') {
        console.error('No E-HAPLOS device found. Make sure your device is powered on and advertising.');
      } else if (btError.name === 'NotSupportedError') {
        console.error('Web Bluetooth not supported. Please use Chrome, Edge, or Opera.');
      } else if (btError.name === 'SecurityError') {
        console.error('Bluetooth access denied. Please allow Bluetooth permissions.');
      }
      return false;
    }
  }

  disconnect(): void {
    if (this.server) {
      console.log('Disconnecting from E-HAPLOS device...');
      this.server.disconnect();
      this.server = null;
      this.device = null;
      this.characteristic = null;
      console.log('E-HAPLOS device disconnected');
    }
  }

  isConnected(): boolean {
    return this.server?.connected || false;
  }

  onDataReceived(callback: (data: SensorData) => void): void {
    this.dataCallback = callback;
  }

  private handleDataReceived(event: Event): void {
    if (!this.dataCallback) return;
    
    const target = event.target as BluetoothRemoteGATTCharacteristic;
    const value = target.value;
    
    if (value) {
      // Parse the data from the E-HAPLOS device
      // Expected format: fsr1,fsr2,zReal,zImaginary
      const decoder = new TextDecoder();
      const data = decoder.decode(value);
      console.log('Received E-HAPLOS data:', data);
      
      const values = data.trim().split(',').map(Number);
      
      if (values.length >= 4 && !values.some(isNaN)) {
        const fsr1 = values[0];
        const fsr2 = values[1];
        const zReal = values[2];
        const zImaginary = values[3];
        
        const totalPressure = (fsr1 + fsr2) / 1000;
        const zMagnitude = Math.sqrt(zReal * zReal + zImaginary * zImaginary);
        
        const diagnosis = Math.abs(zReal) < 10000 ? 
          "Normal soft tissue characteristics" : 
          "Dense tissue detected - further evaluation recommended";
        
        // Generate EIS frequency sweep data (logarithmic)
        const frequencies = [100000.0, 125892.0, 158489.0, 199526.0, 251188.0, 316228.0, 398107.0, 501187.0];
        const eisFrequencyData = frequencies.map(freq => {
          // Simulate impedance variation based on frequency and current readings
          const baseImpedance = zMagnitude;
          const frequencyFactor = Math.log10(freq / 100000) * 0.3;
          const impedance = baseImpedance * (1 + frequencyFactor + (Math.random() - 0.5) * 0.1);
          const phase = Math.atan2(zImaginary, zReal) * (180 / Math.PI) + (Math.random() - 0.5) * 5;
          
          return {
            frequency: freq,
            impedance: Math.abs(impedance),
            phase: phase
          };
        });
        
        console.log('Parsed sensor data:', { fsr1, fsr2, zReal, zImaginary, eisFrequencyData });
        
        this.dataCallback({
          fsr1,
          fsr2,
          totalPressure,
          zReal,
          zImaginary,
          zMagnitude,
          diagnosis,
          eisFrequencyData
        });
      } else {
        console.warn('Invalid data format from E-HAPLOS device:', data);
      }
    }
  }
}

export class SimulatedBluetoothService implements BluetoothService {
  private connected = false;
  private interval: NodeJS.Timeout | null = null;
  private dataCallback: ((data: SensorData) => void) | null = null;

  async connect(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.connected = true;
        this.startSimulation();
        resolve(true);
      }, 2000);
    });
  }

  disconnect(): void {
    this.connected = false;
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  onDataReceived(callback: (data: SensorData) => void): void {
    this.dataCallback = callback;
  }

  private startSimulation(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
    
    this.interval = setInterval(() => {
      if (this.dataCallback && this.connected) {
        const fsr1 = Math.random() * 50;
        const fsr2 = Math.random() * 50;
        const totalPressure = (fsr1 + fsr2) / 1000;
        const zReal = (Math.random() * 20000 - 10000);
        const zImaginary = (Math.random() * 100);
        const zMagnitude = Math.sqrt(zReal * zReal + zImaginary * zImaginary);
        
        const diagnosis = Math.abs(zReal) < 10000 ? 
          "Normal soft tissue characteristics" : 
          "Dense tissue detected - further evaluation recommended";
        
        // Generate EIS frequency sweep data for simulation
        const frequencies = [100000.0, 125892.0, 158489.0, 199526.0, 251188.0, 316228.0, 398107.0, 501187.0];
        const eisFrequencyData = frequencies.map(freq => {
          const baseImpedance = zMagnitude;
          const frequencyFactor = Math.log10(freq / 100000) * 0.2;
          const impedance = baseImpedance * (1 + frequencyFactor + (Math.random() - 0.5) * 0.15);
          const phase = Math.atan2(zImaginary, zReal) * (180 / Math.PI) + (Math.random() - 0.5) * 8;
          
          return {
            frequency: freq,
            impedance: Math.abs(impedance),
            phase: phase
          };
        });
        
        this.dataCallback({
          fsr1,
          fsr2,
          totalPressure,
          zReal,
          zImaginary,
          zMagnitude,
          diagnosis,
          eisFrequencyData
        });
      }
    }, 1000);
  }
}

export function createBluetoothService(): BluetoothService {
  if (navigator.bluetooth) {
    return new WebBluetoothService();
  } else {
    return new SimulatedBluetoothService();
  }
}
