import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { EISFrequencyPoint } from '@/lib/bluetooth';

interface EISFrequencyGraphProps {
  data: EISFrequencyPoint[];
  isActive: boolean;
}

export function EISFrequencyGraph({ data, isActive }: EISFrequencyGraphProps) {
  // Format frequency for display (exact values)
  const formatFrequency = (frequency: number) => {
    if (frequency >= 1000000) {
      return `${(frequency / 1000000).toFixed(1)}M`;
    } else if (frequency >= 1000) {
      return `${(frequency / 1000).toFixed(0)}k`;
    }
    return frequency.toString();
  };

  // Format impedance for display
  const formatImpedance = (impedance: number) => {
    if (impedance >= 1000) {
      return `${(impedance / 1000).toFixed(2)}kΩ`;
    }
    return `${impedance.toFixed(2)}Ω`;
  };

  // Custom tooltip for the graph
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const frequency = parseFloat(label) * 1000; // Convert back from kHz
      const impedance = payload[0].value;
      return (
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{`Frequency: ${frequency.toFixed(0)} Hz`}</p>
          <p className="text-blue-400">{`Impedance: ${formatImpedance(impedance)}`}</p>
        </div>
      );
    }
    return null;
  };

  // Transform data for logarithmic display - keep exact frequency values
  const chartData = data.map(point => ({
    frequency: point.frequency, // Keep exact frequency values
    impedance: point.impedance,
    phase: point.phase
  }));

  // Define the exact logarithmic frequency ticks
  const frequencyTicks = [100000.0, 125892.0, 158489.0, 199526.0, 251188.0, 316228.0, 398107.0, 501187.0];

  return (
    <div className="w-full h-80">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-300">EIS Frequency Sweep (Logarithmic Scale)</h4>
        <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-500'}`} />
      </div>
      
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
          <XAxis 
            dataKey="frequency"
            type="number"
            scale="log"
            domain={['dataMin', 'dataMax']}
            ticks={frequencyTicks}
            stroke="#9CA3AF"
            fontSize={10}
            tickFormatter={formatFrequency}
            angle={-45}
            textAnchor="end"
            height={80}
            label={{ 
              value: 'Frequency (Hz)', 
              position: 'insideBottom', 
              offset: -5,
              style: { textAnchor: 'middle', fill: '#9CA3AF' }
            }}
          />
          <YAxis 
            stroke="#9CA3AF"
            fontSize={12}
            tickFormatter={formatImpedance}
            label={{ 
              value: 'Impedance (Ω)', 
              angle: -90, 
              position: 'insideLeft',
              style: { textAnchor: 'middle', fill: '#9CA3AF' }
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="impedance" 
            stroke="#3B82F6" 
            strokeWidth={2}
            dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2, fill: '#1D4ED8' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}