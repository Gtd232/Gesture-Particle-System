import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface HandControllerProps {
  onExpansionChange: (val: number) => void;
  videoRef: React.RefObject<HTMLVideoElement>;
  visible: boolean;
}

const HandController: React.FC<HandControllerProps> = ({ onExpansionChange, videoRef, visible }) => {
  const [loaded, setLoaded] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);
  const smoothedFactorRef = useRef<number>(0);

  useEffect(() => {
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setLoaded(true);
      } catch (e) {
        console.error("Failed to load MediaPipe:", e);
      }
    };
    init();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      handLandmarkerRef.current?.close();
    };
  }, []);

  const predict = () => {
    const video = videoRef.current;
    const landmarker = handLandmarkerRef.current;
    
    if (video && landmarker && video.readyState >= 2) {
      if (video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const results = landmarker.detectForVideo(video, performance.now());
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          // Distance between Thumb Tip (4) and Index Finger Tip (8)
          const thumbTip = landmarks[4];
          const indexTip = landmarks[8];
          
          const distance = Math.sqrt(
            Math.pow(thumbTip.x - indexTip.x, 2) + 
            Math.pow(thumbTip.y - indexTip.y, 2)
          );

          // --- TUNING ---
          // Min: Increased to 0.08 to create a larger "deadzone" for closed hands.
          //      This makes it easier to reach 0% without perfect pinching.
          // Max: Increased range to 0.25 to make the expansion gesture have more travel
          //      and sensitivity control.
          const minThreshold = 0.08; 
          const maxThreshold = 0.25;

          let targetFactor = (distance - minThreshold) / (maxThreshold - minThreshold);
          targetFactor = Math.max(0, Math.min(1, targetFactor));
          
          // --- SMOOTHING ---
          // Lerp current value towards target to reduce camera jitter
          const smoothingFactor = 0.15;
          const current = smoothedFactorRef.current;
          let newValue = current + (targetFactor - current) * smoothingFactor;

          // --- SNAPPING ---
          // If very close to 0, snap to 0 to ensure model forms completely
          if (newValue < 0.01) newValue = 0;
          
          smoothedFactorRef.current = newValue;
          onExpansionChange(newValue);
        }
      }
    }
    requestRef.current = requestAnimationFrame(predict);
  };

  useEffect(() => {
    if (loaded && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener('loadeddata', predict);
          }
        })
        .catch((err) => console.error("Camera error:", err));
    }
  }, [loaded]);

  return (
    <div className={`fixed top-4 left-4 z-50 w-32 h-24 bg-black/50 rounded-lg overflow-hidden border border-white/20 backdrop-blur-sm pointer-events-none transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}>
       <video 
         ref={videoRef} 
         autoPlay 
         playsInline 
         muted 
         className="w-full h-full object-cover opacity-50 transform scale-x-[-1]" 
       />
       {!loaded && visible && <div className="absolute inset-0 flex items-center justify-center text-xs text-white">Loading AI...</div>}
    </div>
  );
};

export default HandController;