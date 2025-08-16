import streamlit as st
import streamlit.components.v1 as components
import os

# Configure the Streamlit page
st.set_page_config(
    page_title="E-HAPLOS PROJECT",
    page_icon="🩺",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Hide Streamlit's default header and footer
hide_streamlit_style = """
<style>
#MainMenu {visibility: hidden;}
footer {visibility: hidden;}
header {visibility: hidden;}
.stApp > header {display: none;}
</style>
"""
st.markdown(hide_streamlit_style, unsafe_allow_html=True)

# Define the HTML content (you can replace this with your actual HTML)
html_content = """
<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>E-HAPLOS PROJECT - Sensor Monitoring</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #0a0a0a;
            color: #e0e0e0;
            margin: 0;
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background-color: #1a1a1a;
            border-radius: 12px;
            padding: 30px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.8);
        }
        h1 {
            color: #ffffff;
            font-weight: 300;
            font-size: 2.5rem;
            text-align: center;
            margin-bottom: 10px;
        }
        .tagline {
            color: #fbbf24;
            text-align: center;
            font-size: 1.2rem;
            margin-bottom: 5px;
        }
        .author {
            color: #9ca3af;
            text-align: center;
            font-size: 0.9rem;
            margin-bottom: 30px;
        }
        .disclaimer {
            background-color: rgba(217, 119, 6, 0.1);
            border: 1px solid rgba(217, 119, 6, 0.3);
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
            text-align: center;
        }
        .disclaimer-title {
            color: #fbbf24;
            font-weight: 600;
            margin-bottom: 10px;
        }
        .disclaimer-text {
            color: #9ca3af;
            font-size: 0.9rem;
        }
        .status-panel {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .status-card {
            background-color: #2a2a2a;
            border-radius: 8px;
            padding: 20px;
            text-align: center;
        }
        .status-indicator {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background-color: #404040;
            margin: 0 auto 10px;
            transition: background-color 0.3s;
        }
        .status-indicator.active {
            background-color: #10b981;
        }
        .status-label {
            color: #9ca3af;
            font-size: 0.9rem;
        }
        .connect-btn {
            background-color: #3b82f6;
            color: white;
            border: none;
            padding: 12px 30px;
            border-radius: 6px;
            font-size: 1rem;
            cursor: pointer;
            display: block;
            margin: 20px auto;
        }
        .connect-btn:hover {
            background-color: #2563eb;
        }
        .readings-section {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin: 30px 0;
        }
        .reading-card {
            background-color: #2a2a2a;
            border-radius: 8px;
            padding: 20px;
        }
        .card-title {
            color: #ffffff;
            font-size: 1.1rem;
            margin-bottom: 15px;
        }
        .reading-item {
            display: flex;
            justify-content: space-between;
            padding: 10px;
            background-color: #1a1a1a;
            border-radius: 6px;
            margin-bottom: 10px;
        }
        .reading-value {
            color: #ffffff;
            font-weight: bold;
        }
        .reading-unit {
            color: #9ca3af;
            font-size: 0.8rem;
        }
        .demo-note {
            background-color: #1e3a8a;
            color: #bfdbfe;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>E-HAPLOS PROJECT</h1>
        <p class="tagline">Gawa ng Filipino Para sa Filipino</p>
        <p class="author">By Ralph Jirell</p>
        
        <div class="disclaimer">
            <div class="disclaimer-title">⚠️ Medical Disclaimer</div>
            <div class="disclaimer-text">
                This device is for research and educational purposes only. It is not intended for medical diagnosis, treatment, or clinical decision-making. Always consult qualified healthcare professionals for medical advice.
            </div>
        </div>
        
        <button class="connect-btn" onclick="connectDevice()">Connect E-HAPLOS Device</button>
        
        <div class="status-panel">
            <div class="status-card">
                <div class="status-indicator" id="bluetooth-status"></div>
                <div class="status-label">Bluetooth</div>
            </div>
            <div class="status-card">
                <div class="status-indicator" id="fsr-status"></div>
                <div class="status-label">FSR Sensors</div>
            </div>
            <div class="status-card">
                <div class="status-indicator" id="eis-status"></div>
                <div class="status-label">EIS Readings</div>
            </div>
        </div>
        
        <div class="readings-section">
            <div class="reading-card">
                <div class="card-title">Force-Sensing Resistors</div>
                <div class="reading-item">
                    <span>FSR 1:</span>
                    <div>
                        <span class="reading-value" id="fsr1-reading">--</span>
                        <span class="reading-unit">g</span>
                    </div>
                </div>
                <div class="reading-item">
                    <span>FSR 2:</span>
                    <div>
                        <span class="reading-value" id="fsr2-reading">--</span>
                        <span class="reading-unit">g</span>
                    </div>
                </div>
                <div class="reading-item">
                    <span>Total Pressure:</span>
                    <div>
                        <span class="reading-value" id="total-pressure">--</span>
                        <span class="reading-unit">kg</span>
                    </div>
                </div>
            </div>
            
            <div class="reading-card">
                <div class="card-title">Electrical Impedance Spectroscopy</div>
                <div class="reading-item">
                    <span>Z Real:</span>
                    <div>
                        <span class="reading-value" id="z-real-reading">--</span>
                        <span class="reading-unit">Ω</span>
                    </div>
                </div>
                <div class="reading-item">
                    <span>Z Imaginary:</span>
                    <div>
                        <span class="reading-value" id="z-imaginary-reading">--</span>
                        <span class="reading-unit">Ω</span>
                    </div>
                </div>
                <div class="reading-item">
                    <span>Magnitude:</span>
                    <div>
                        <span class="reading-value" id="z-magnitude-reading">--</span>
                        <span class="reading-unit">Ω</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="reading-card">
            <div class="card-title">Diagnosis</div>
            <div class="reading-item">
                <span>Assessment:</span>
                <span class="reading-value" id="diagnosis-text">Awaiting sensor data...</span>
            </div>
        </div>
        
        <div class="demo-note">
            📱 This is a demo version. For full Bluetooth functionality, use Chrome/Edge browser on a device with Bluetooth capability.
        </div>
    </div>
    
    <script>
        let isConnected = false;
        let simulationInterval = null;
        
        function connectDevice() {
            if (isConnected) {
                disconnect();
                return;
            }
            
            // Simulate connection process
            const btn = document.querySelector('.connect-btn');
            btn.textContent = 'Connecting...';
            btn.disabled = true;
            
            setTimeout(() => {
                isConnected = true;
                btn.textContent = 'Disconnect Device';
                btn.disabled = false;
                
                // Update status indicators
                document.getElementById('bluetooth-status').classList.add('active');
                
                // Start simulation
                startSimulation();
            }, 2000);
        }
        
        function disconnect() {
            isConnected = false;
            const btn = document.querySelector('.connect-btn');
            btn.textContent = 'Connect E-HAPLOS Device';
            
            // Clear status indicators
            document.getElementById('bluetooth-status').classList.remove('active');
            document.getElementById('fsr-status').classList.remove('active');
            document.getElementById('eis-status').classList.remove('active');
            
            // Clear readings
            document.getElementById('fsr1-reading').textContent = '--';
            document.getElementById('fsr2-reading').textContent = '--';
            document.getElementById('total-pressure').textContent = '--';
            document.getElementById('z-real-reading').textContent = '--';
            document.getElementById('z-imaginary-reading').textContent = '--';
            document.getElementById('z-magnitude-reading').textContent = '--';
            document.getElementById('diagnosis-text').textContent = 'Awaiting sensor data...';
            
            // Stop simulation
            if (simulationInterval) {
                clearInterval(simulationInterval);
                simulationInterval = null;
            }
        }
        
        function startSimulation() {
            simulationInterval = setInterval(() => {
                if (!isConnected) return;
                
                // Generate random sensor data
                const fsr1 = Math.random() * 50;
                const fsr2 = Math.random() * 50;
                const totalPressure = (fsr1 + fsr2) / 1000;
                const zReal = (Math.random() * 20000 - 10000);
                const zImaginary = (Math.random() * 100);
                const zMagnitude = Math.sqrt(zReal * zReal + zImaginary * zImaginary);
                
                // Update FSR readings
                document.getElementById('fsr1-reading').textContent = fsr1.toFixed(2);
                document.getElementById('fsr2-reading').textContent = fsr2.toFixed(2);
                document.getElementById('total-pressure').textContent = totalPressure.toFixed(3);
                
                // Update EIS readings
                document.getElementById('z-real-reading').textContent = zReal.toFixed(2);
                document.getElementById('z-imaginary-reading').textContent = zImaginary.toFixed(2);
                document.getElementById('z-magnitude-reading').textContent = zMagnitude.toFixed(2);
                
                // Update status indicators
                if (fsr1 > 1 && fsr2 > 1) {
                    document.getElementById('fsr-status').classList.add('active');
                    document.getElementById('eis-status').classList.add('active');
                    
                    // Update diagnosis
                    const diagnosis = Math.abs(zReal) < 10000 ? 
                        "Normal soft tissue characteristics" : 
                        "Dense tissue detected - further evaluation recommended";
                    document.getElementById('diagnosis-text').textContent = diagnosis;
                } else {
                    document.getElementById('fsr-status').classList.remove('active');
                    document.getElementById('eis-status').classList.remove('active');
                    document.getElementById('diagnosis-text').textContent = 'Insufficient contact pressure';
                }
            }, 1000);
        }
    </script>
</body>
</html>
"""

# Display the HTML content using Streamlit
components.html(html_content, height=800, scrolling=True)

# Add some information below
st.markdown("---")
st.markdown("### 📋 Deployment Information")
st.info("This E-HAPLOS PROJECT app is ready for Streamlit deployment. Use `streamlit run app.py` to run locally or deploy to Streamlit Cloud.")

col1, col2 = st.columns(2)
with col1:
    st.markdown("**🔧 Features:**")
    st.markdown("- Simulated Bluetooth connectivity")
    st.markdown("- Real-time sensor data display")
    st.markdown("- FSR and EIS readings")
    st.markdown("- Medical diagnostic interface")

with col2:
    st.markdown("**🚀 Deployment Ready:**")
    st.markdown("- Streamlit compatible")
    st.markdown("- No external dependencies")
    st.markdown("- Responsive design")
    st.markdown("- Professional medical theme")