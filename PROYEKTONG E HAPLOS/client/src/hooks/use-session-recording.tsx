import { useState, useEffect, useRef } from 'react';
import { SensorData } from '@/lib/bluetooth';

interface SessionRecording {
  timestamp: Date;
  data: SensorData;
}

interface UseSessionRecordingReturn {
  isRecording: boolean;
  sessionDuration: string;
  recordedData: SessionRecording[];
  startRecording: () => void;
  stopRecording: () => void;
  sessionStatus: 'idle' | 'recording' | 'stopped';
}

export function useSessionRecording(currentSensorData: SensorData): UseSessionRecordingReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [sessionDuration, setSessionDuration] = useState('00:00');
  const [recordedData, setRecordedData] = useState<SessionRecording[]>([]);
  const [sessionStatus, setSessionStatus] = useState<'idle' | 'recording' | 'stopped'>('idle');
  
  const sessionStartTime = useRef<Date | null>(null);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);

  const startRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      setSessionStatus('recording');
      sessionStartTime.current = new Date();
      setRecordedData([]);
      
      // Start timer
      timerInterval.current = setInterval(() => {
        if (sessionStartTime.current) {
          const elapsed = Date.now() - sessionStartTime.current.getTime();
          const minutes = Math.floor(elapsed / 60000);
          const seconds = Math.floor((elapsed % 60000) / 1000);
          setSessionDuration(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setSessionStatus('stopped');
      sessionStartTime.current = null;
      
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
        timerInterval.current = null;
      }
    }
  };

  // Record data when recording is active and sensor data changes
  useEffect(() => {
    if (isRecording && (currentSensorData.fsr1 > 0 || currentSensorData.fsr2 > 0)) {
      setRecordedData(prev => [...prev, {
        timestamp: new Date(),
        data: { ...currentSensorData }
      }]);
    }
  }, [isRecording, currentSensorData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, []);

  return {
    isRecording,
    sessionDuration,
    recordedData,
    startRecording,
    stopRecording,
    sessionStatus
  };
}
