import React, { useState, useEffect, useRef } from 'react';
import Experience from './components/Experience';
import Interface from './components/Interface';
import HandController from './components/HandController';
import DrawingCanvas from './components/DrawingCanvas';
import { ParticleData, ParticleSettings, AppMode } from './types';
import { generateDefaultShape, processImageToPoints, getImageDataFromSrc } from './utils/processing';

const App: React.FC = () => {
  // --- State ---
  const [mode, setMode] = useState<AppMode>('default');
  const [particleData, setParticleData] = useState<ParticleData>({ 
    id: 'init', 
    positions: new Float32Array(0), 
    count: 0 
  });
  const [settings, setSettings] = useState<ParticleSettings>({
    color: '#00ccff',
    size: 0.20, 
    density: 2,
    expansion: 0,
    autoRotate: true,
    turbulence: 1.0
  });
  const [gestureActive, setGestureActive] = useState(false);
  
  // UI States
  const [showUI, setShowUI] = useState(true);
  const [showCam, setShowCam] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);

  // --- Initialization ---
  useEffect(() => {
    // Load default sphere on mount
    const data = generateDefaultShape(30000); 
    setParticleData(data);
  }, []);

  // --- Handlers ---
  
  const handleExpansionChange = (val: number) => {
    setGestureActive(true);
    setSettings(prev => ({
        ...prev,
        expansion: val
    }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      try {
        const imageData = await getImageDataFromSrc(url);
        const data = processImageToPoints(imageData, 200, 2); // Threshold high for "dark parts"
        setParticleData(data);
      } catch (err) {
        console.error("Failed to process image", err);
      }
    }
  };

  const handleDrawComplete = (imageData: ImageData) => {
      // Process with high threshold so black strokes are picked up
      const data = processImageToPoints(imageData, 200, 2); 
      setParticleData(data);
      setMode('default');
  };

  const handleReset = () => {
      const data = generateDefaultShape(30000);
      setParticleData(data);
      setSettings(prev => ({ 
        ...prev, 
        color: '#00ccff', 
        size: 0.20,
        expansion: 0,
        turbulence: 1.0
      }));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
  };

  return (
    <div className="relative w-full h-full bg-neutral-900 overflow-hidden font-sans">
      
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Experience particleData={particleData} settings={settings} />
      </div>

      {/* Hand Tracking Logic */}
      <HandController 
        onExpansionChange={handleExpansionChange} 
        videoRef={videoRef}
        visible={showCam}
      />

      {/* UI Overlay */}
      <Interface 
        settings={settings}
        setSettings={setSettings}
        onUpload={handleUpload}
        onDrawMode={() => setMode('draw')}
        onReset={handleReset}
        gestureActive={gestureActive}
        showUI={showUI}
        setShowUI={setShowUI}
        showCam={showCam}
        setShowCam={setShowCam}
        toggleFullscreen={toggleFullscreen}
      />

      {/* Drawing Modal */}
      {mode === 'draw' && (
        <DrawingCanvas 
            onComplete={handleDrawComplete}
            onCancel={() => setMode('default')}
        />
      )}
      
      {/* Hints (Hidden if UI is hidden to make it cleaner) */}
      <div className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/40 text-sm pointer-events-none text-center transition-opacity duration-300 ${showUI ? 'opacity-100' : 'opacity-0'}`}>
        {!gestureActive && <p>Show hand to camera. Pinch to Aggregate. Open to Diffuse.</p>}
        <p className="text-xs opacity-50 mt-1">MediaPipe Hand Tracking • Three.js WebGL</p>
      </div>
    </div>
  );
};

export default App;