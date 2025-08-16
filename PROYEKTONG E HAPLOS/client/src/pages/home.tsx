import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Bluetooth, Hand, Stethoscope, ChartLine, Play, Square, FileText, Wifi } from 'lucide-react';
import { useSensorData } from '@/hooks/use-sensor-data';
import { useSessionRecording } from '@/hooks/use-session-recording';
import { generatePDFReport, UserInfo } from '@/lib/pdf-generator';
import { useToast } from '@/hooks/use-toast';
import { EISFrequencyGraph } from '@/components/eis-frequency-graph';

export default function Home() {
  const [userInfo, setUserInfo] = useState<UserInfo>({ name: '', age: '' });
  const { toast } = useToast();
  
  const {
    sensorData,
    bluetoothStatus,
    fsrActive,
    eisActive,
    connectDevice,
    disconnectDevice
  } = useSensorData();

  const {
    isRecording,
    sessionDuration,
    recordedData,
    startRecording,
    stopRecording,
    sessionStatus
  } = useSessionRecording(sensorData);

  const handleConnect = async () => {
    if (bluetoothStatus === 'connected') {
      disconnectDevice();
      toast({
        title: "Device Disconnected",
        description: "E-HAPLOS device has been disconnected"
      });
    } else {
      try {
        await connectDevice();
        // Wait a bit for state to update then check connection status
        setTimeout(() => {
          if (bluetoothStatus === 'connected') {
            toast({
              title: "E-HAPLOS Connected",
              description: "Device connected successfully. Real-time data streaming started."
            });
          } else {
            toast({
              title: "Connection Failed",
              description: "Could not connect to E-HAPLOS device. Make sure it's powered on and nearby.",
              variant: "destructive"
            });
          }
        }, 500);
      } catch (error) {
        toast({
          title: "Connection Error",
          description: "Failed to connect to E-HAPLOS device. Check browser compatibility and device status.",
          variant: "destructive"
        });
      }
    }
  };

  const handleExportPDF = async () => {
    try {
      const sessionData = {
        userInfo,
        startTime: recordedData.length > 0 ? recordedData[0].timestamp : new Date(),
        endTime: new Date(),
        readings: recordedData,
        currentReadings: sensorData
      };
      
      await generatePDFReport(sessionData);
      toast({
        title: "PDF Generated",
        description: "Report has been downloaded successfully"
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not generate PDF report",
        variant: "destructive"
      });
    }
  };

  const getConnectButtonText = () => {
    switch (bluetoothStatus) {
      case 'connecting': return 'Connecting...';
      case 'connected': return 'Connected';
      default: return 'Connect Device';
    }
  };

  return (
    <div className="min-h-screen p-4 bg-[var(--medical-dark)]">
      <div className="w-full max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <Card className="medical-card">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <h1 className="text-4xl font-light text-white mb-2" data-testid="app-title">E-HAPLOS PROJECT</h1>
              <p className="text-yellow-400 text-lg font-medium" data-testid="app-tagline">Gawa ng Filipino Para sa Filipino</p>
              <p className="text-gray-400 text-sm mt-2" data-testid="app-author">By Ralph Jirell</p>
            </div>
            
            {/* Medical Disclaimer */}
            <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center mb-2">
                <AlertTriangle className="text-yellow-400 mr-2 h-5 w-5" />
                <span className="text-yellow-400 font-semibold" data-testid="disclaimer-title">Medical Disclaimer</span>
              </div>
              <p className="text-sm text-gray-400" data-testid="disclaimer-text">
                This device is for research and educational purposes only. It is not intended for medical diagnosis, treatment, or clinical decision-making. Always consult qualified healthcare professionals for medical advice.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* User Information Form */}
        <Card className="medical-card" data-testid="user-form-section">
          <CardContent className="p-6">
            <h2 className="text-xl font-medium text-white mb-4 flex items-center">
              <Stethoscope className="mr-3 h-5 w-5" style={{ color: 'var(--medical-primary)' }} />
              User Information
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="user-name" className="text-gray-400">Full Name</Label>
                <Input
                  id="user-name"
                  data-testid="input-user-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={userInfo.name}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                  className="medical-input mt-2"
                />
              </div>
              <div>
                <Label htmlFor="user-age" className="text-gray-400">Age</Label>
                <Input
                  id="user-age"
                  data-testid="input-user-age"
                  type="number"
                  placeholder="Enter your age"
                  min="1"
                  max="120"
                  value={userInfo.age}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, age: e.target.value }))}
                  className="medical-input mt-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Connection Panel */}
        <Card className="medical-card">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-medium text-white flex items-center">
                <Bluetooth className="mr-3 h-5 w-5" style={{ color: 'var(--medical-primary)' }} />
                Device Connection
              </h2>
              <Button
                onClick={handleConnect}
                disabled={bluetoothStatus === 'connecting'}
                className="medical-btn-primary px-6 py-3 flex items-center"
                data-testid="button-connect-device"
              >
                <Wifi className="mr-2 h-4 w-4" />
                {getConnectButtonText()}
              </Button>
            </div>

            {/* Status Indicators */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex justify-center mb-3">
                  <span 
                    className={`status-indicator ${bluetoothStatus === 'connected' ? 'active' : ''}`}
                    data-testid="status-bluetooth"
                  />
                </div>
                <p className="text-gray-400 text-sm font-medium">Bluetooth</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-3">
                  <span 
                    className={`status-indicator ${fsrActive ? 'active' : ''}`}
                    data-testid="status-fsr"
                  />
                </div>
                <p className="text-gray-400 text-sm font-medium">FSR Sensors</p>
              </div>
              <div className="text-center">
                <div className="flex justify-center mb-3">
                  <span 
                    className={`status-indicator ${eisActive ? 'active' : ''}`}
                    data-testid="status-eis"
                  />
                </div>
                <p className="text-gray-400 text-sm font-medium">EIS Readings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sensor Readings */}
        <div className="grid md:grid-cols-2 gap-6">
          
          {/* FSR Readings Card */}
          <Card className="medical-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center">
                <Hand className="mr-3 h-5 w-5" style={{ color: 'var(--medical-success)' }} />
                Force-Sensing Resistors
              </h3>
              <div className="space-y-4">
                <div className="medical-secondary rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">FSR 1:</span>
                    <span className="text-white font-bold text-lg" data-testid="reading-fsr1">
                      {sensorData.fsr1.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right text-gray-400 text-sm">grams</div>
                </div>
                <div className="medical-secondary rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">FSR 2:</span>
                    <span className="text-white font-bold text-lg" data-testid="reading-fsr2">
                      {sensorData.fsr2.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right text-gray-400 text-sm">grams</div>
                </div>
                <div className="bg-gradient-to-r from-blue-500/20 to-green-500/20 border border-blue-500/30 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-medium">Total Pressure:</span>
                    <span className="text-white font-bold text-xl" data-testid="reading-total-pressure">
                      {sensorData.totalPressure.toFixed(3)}
                    </span>
                  </div>
                  <div className="text-right text-gray-400 text-sm">kilograms</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* EIS Readings Card */}
          <Card className="medical-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center">
                <ChartLine className="mr-3 h-5 w-5" style={{ color: 'var(--medical-accent)' }} />
                Electrical Impedance Spectroscopy
              </h3>
              <div className="space-y-4">
                <div className="medical-secondary rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Z Real:</span>
                    <span className="text-white font-bold text-lg" data-testid="reading-z-real">
                      {sensorData.zReal.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right text-gray-400 text-sm">Ω</div>
                </div>
                <div className="medical-secondary rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Z Imaginary:</span>
                    <span className="text-white font-bold text-lg" data-testid="reading-z-imaginary">
                      {sensorData.zImaginary.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right text-gray-400 text-sm">Ω</div>
                </div>
                <div className="medical-secondary rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Magnitude:</span>
                    <span className="text-white font-bold text-lg" data-testid="reading-z-magnitude">
                      {sensorData.zMagnitude.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right text-gray-400 text-sm">Ω</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* EIS Frequency Graph */}
        <Card className="medical-card">
          <CardContent className="p-6">
            <h3 className="text-lg font-medium text-white mb-4 flex items-center">
              <ChartLine className="mr-3 h-5 w-5" style={{ color: 'var(--medical-accent)' }} />
              EIS Frequency Sweep Analysis
            </h3>
            <div className="medical-secondary rounded-lg p-4">
              <EISFrequencyGraph 
                data={sensorData.eisFrequencyData} 
                isActive={eisActive}
              />
            </div>
          </CardContent>
        </Card>

        {/* Diagnosis Section */}
        <Card className="medical-card">
          <CardContent className="p-6">
            <h3 className="text-lg font-medium text-white mb-4 flex items-center">
              <Stethoscope className="mr-3 h-5 w-5" style={{ color: 'var(--medical-accent)' }} />
              Analysis Results
            </h3>
            <div className="medical-secondary rounded-lg p-6">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 font-medium">Current Assessment:</span>
                <span className="text-white font-bold text-lg italic" data-testid="text-diagnosis">
                  {sensorData.diagnosis}
                </span>
              </div>
              <div className="mt-4 text-gray-400 text-sm">
                <AlertTriangle className="inline mr-2 h-4 w-4" />
                Assessment based on impedance measurements. For medical interpretation, consult a healthcare professional.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Session Controls */}
        <Card className="medical-card">
          <CardContent className="p-6">
            <h3 className="text-lg font-medium text-white mb-4 flex items-center">
              <ChartLine className="mr-3 h-5 w-5" style={{ color: 'var(--medical-primary)' }} />
              Session Management
            </h3>
            <div className="flex flex-col md:flex-row gap-4">
              <Button
                onClick={startRecording}
                disabled={isRecording}
                className="flex-1 medical-btn-success px-6 py-3 flex items-center justify-center"
                data-testid="button-start-recording"
              >
                <Play className="mr-2 h-4 w-4" />
                Start Recording
              </Button>
              <Button
                onClick={stopRecording}
                disabled={!isRecording}
                className="flex-1 medical-btn-error px-6 py-3 flex items-center justify-center"
                data-testid="button-stop-recording"
              >
                <Square className="mr-2 h-4 w-4" />
                Stop Recording
              </Button>
              <Button
                onClick={handleExportPDF}
                className="flex-1 medical-btn-warning px-6 py-3 flex items-center justify-center"
                data-testid="button-export-pdf"
              >
                <FileText className="mr-2 h-4 w-4" />
                Export PDF Report
              </Button>
            </div>
            <div className="mt-4 medical-secondary rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Session Status:</span>
                <span className="text-white font-medium capitalize" data-testid="text-session-status">
                  {sessionStatus}
                </span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-gray-400">Duration:</span>
                <span className="text-white font-medium" data-testid="text-session-duration">
                  {sessionDuration}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
