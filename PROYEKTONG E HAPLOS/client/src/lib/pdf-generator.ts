import { SensorData } from './bluetooth';

declare global {
  interface Window {
    jsPDF: any;
  }
}

export interface UserInfo {
  name: string;
  age: string;
}

export interface SessionData {
  userInfo: UserInfo;
  startTime: Date;
  endTime: Date;
  readings: Array<{
    timestamp: Date;
    data: SensorData;
  }>;
  currentReadings: SensorData;
}

export async function generatePDFReport(sessionData: SessionData): Promise<void> {
  // Dynamically import jsPDF
  if (!window.jsPDF) {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    document.head.appendChild(script);
    
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
    });
  }

  const { jsPDF } = window.jsPDF;
  const doc = new jsPDF();
  
  let yPosition = 30;
  
  // Header
  doc.setFontSize(20);
  doc.text('E-HAPLOS PROJECT - Sensor Report', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(12);
  doc.text('Gawa ng Filipino Para sa Filipino', 20, yPosition);
  yPosition += 10;
  
  doc.text(`Generated: ${new Date().toLocaleString()}`, 20, yPosition);
  yPosition += 20;
  
  // User Information
  doc.setFontSize(14);
  doc.text('User Information:', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(12);
  doc.text(`Name: ${sessionData.userInfo.name || 'Not provided'}`, 20, yPosition);
  yPosition += 8;
  
  doc.text(`Age: ${sessionData.userInfo.age || 'Not provided'}`, 20, yPosition);
  yPosition += 20;
  
  // Session Information
  doc.setFontSize(14);
  doc.text('Session Information:', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(12);
  doc.text(`Start Time: ${sessionData.startTime.toLocaleString()}`, 20, yPosition);
  yPosition += 8;
  
  doc.text(`End Time: ${sessionData.endTime.toLocaleString()}`, 20, yPosition);
  yPosition += 8;
  
  const duration = Math.floor((sessionData.endTime.getTime() - sessionData.startTime.getTime()) / 1000);
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  doc.text(`Duration: ${minutes}:${seconds.toString().padStart(2, '0')}`, 20, yPosition);
  yPosition += 20;
  
  // Current Readings
  doc.setFontSize(14);
  doc.text('Final Sensor Readings:', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(12);
  doc.text('Force-Sensing Resistors:', 20, yPosition);
  yPosition += 8;
  
  doc.text(`  FSR 1: ${sessionData.currentReadings.fsr1.toFixed(2)} g`, 25, yPosition);
  yPosition += 6;
  
  doc.text(`  FSR 2: ${sessionData.currentReadings.fsr2.toFixed(2)} g`, 25, yPosition);
  yPosition += 6;
  
  doc.text(`  Total Pressure: ${sessionData.currentReadings.totalPressure.toFixed(3)} kg`, 25, yPosition);
  yPosition += 12;
  
  doc.text('Electrical Impedance Spectroscopy:', 20, yPosition);
  yPosition += 8;
  
  doc.text(`  Z Real: ${sessionData.currentReadings.zReal.toFixed(2)} Ω`, 25, yPosition);
  yPosition += 6;
  
  doc.text(`  Z Imaginary: ${sessionData.currentReadings.zImaginary.toFixed(2)} Ω`, 25, yPosition);
  yPosition += 6;
  
  doc.text(`  Z Magnitude: ${sessionData.currentReadings.zMagnitude.toFixed(2)} Ω`, 25, yPosition);
  yPosition += 12;
  
  doc.text(`Assessment: ${sessionData.currentReadings.diagnosis}`, 20, yPosition);
  yPosition += 20;
  
  // Recorded Data Summary (if available)
  if (sessionData.readings.length > 0) {
    doc.setFontSize(14);
    doc.text('Session Summary:', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(12);
    doc.text(`Total Readings Recorded: ${sessionData.readings.length}`, 20, yPosition);
    yPosition += 8;
    
    // Calculate averages
    const avgFsr1 = sessionData.readings.reduce((sum, r) => sum + r.data.fsr1, 0) / sessionData.readings.length;
    const avgFsr2 = sessionData.readings.reduce((sum, r) => sum + r.data.fsr2, 0) / sessionData.readings.length;
    const avgZReal = sessionData.readings.reduce((sum, r) => sum + r.data.zReal, 0) / sessionData.readings.length;
    const avgZImaginary = sessionData.readings.reduce((sum, r) => sum + r.data.zImaginary, 0) / sessionData.readings.length;
    
    doc.text('Session Averages:', 20, yPosition);
    yPosition += 8;
    
    doc.text(`  Average FSR 1: ${avgFsr1.toFixed(2)} g`, 25, yPosition);
    yPosition += 6;
    
    doc.text(`  Average FSR 2: ${avgFsr2.toFixed(2)} g`, 25, yPosition);
    yPosition += 6;
    
    doc.text(`  Average Z Real: ${avgZReal.toFixed(2)} Ω`, 25, yPosition);
    yPosition += 6;
    
    doc.text(`  Average Z Imaginary: ${avgZImaginary.toFixed(2)} Ω`, 25, yPosition);
    yPosition += 20;
  }
  
  // Medical Disclaimer
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }
  
  doc.setFontSize(10);
  doc.text('MEDICAL DISCLAIMER:', 20, yPosition);
  yPosition += 8;
  
  doc.text('This device is for research and educational purposes only.', 20, yPosition);
  yPosition += 6;
  
  doc.text('It is not intended for medical diagnosis, treatment, or clinical decision-making.', 20, yPosition);
  yPosition += 6;
  
  doc.text('Always consult qualified healthcare professionals for medical advice.', 20, yPosition);
  yPosition += 6;
  
  doc.text('The creators and distributors of this software assume no responsibility for', 20, yPosition);
  yPosition += 6;
  
  doc.text('any medical decisions made based on the information provided by this device.', 20, yPosition);
  
  // Generate filename
  const userName = sessionData.userInfo.name.replace(/\s+/g, '_') || 'Anonymous';
  const date = new Date().toISOString().split('T')[0];
  const filename = `E-HAPLOS_Report_${userName}_${date}.pdf`;
  
  // Save the PDF
  doc.save(filename);
}
