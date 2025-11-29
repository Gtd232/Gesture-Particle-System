import React, { useRef, useState, useEffect } from 'react';

interface DrawingCanvasProps {
  onComplete: (imageData: ImageData) => void;
  onCancel: () => void;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ onComplete, onCancel }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Resize canvas to fit container
  useEffect(() => {
    const handleResize = () => {
        if (containerRef.current && canvasRef.current) {
            const { width, height } = containerRef.current.getBoundingClientRect();
            // Match internal resolution to display size for crispness
            canvasRef.current.width = width;
            canvasRef.current.height = height;
            
            // Re-init context after resize
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, width, height);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = 'black';
                ctx.lineWidth = 15; // Slightly thinner relative to large canvas
            }
        }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Initial Clear
    const ctx = canvasRef.current?.getContext('2d');
    if(ctx && canvasRef.current) {
         ctx.fillStyle = 'white';
         ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    // Canvas coordinate is 1:1 with CSS pixel due to resize logic
    return {
        x: clientX - rect.left,
        y: clientY - rect.top
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext('2d');
    const pos = getPos(e);
    if (ctx) {
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    // Prevent scrolling on touch
    if ('touches' in e) {
        // Only prevent default if touching the canvas
        // e.preventDefault(); 
    }
    
    const ctx = canvasRef.current?.getContext('2d');
    const pos = getPos(e);
    if (ctx) {
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    }
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const handleFinish = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
          onComplete(data);
      }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  return (
    <div className="absolute inset-0 z-40 bg-black/95 flex flex-col items-center justify-center p-2 md:p-6 backdrop-blur-xl">
      <div className="w-full max-w-screen-xl flex justify-between items-center mb-4 px-2">
         <div className="text-white text-xl font-light tracking-wide">
             <span className="font-bold">Creative Mode</span> <span className="text-gray-500">|</span> Draw your shape
         </div>
         <div className="text-xs text-gray-400 hidden md:block">Dark areas become particles</div>
      </div>
      
      <div 
        ref={containerRef}
        className="relative w-full h-[70vh] md:h-[80vh] bg-white rounded-lg shadow-2xl overflow-hidden cursor-crosshair border-4 border-white/10"
      >
          {/* Subtle grid pattern for guidance */}
          <div className="absolute inset-0 pointer-events-none opacity-10" 
               style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} 
          />

          <canvas
            ref={canvasRef}
            className="block w-full h-full touch-none"
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={stopDraw}
            onMouseLeave={stopDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={stopDraw}
          />
      </div>
      
      <div className="flex gap-4 mt-6">
        <button onClick={onCancel} className="px-8 py-3 rounded-full border border-white/30 text-white hover:bg-white/10 transition uppercase text-xs font-bold tracking-wider">
            Cancel
        </button>
        <button onClick={handleClear} className="px-8 py-3 rounded-full border border-white/30 text-white hover:bg-white/10 transition uppercase text-xs font-bold tracking-wider">
            Clear Canvas
        </button>
        <button onClick={handleFinish} className="px-8 py-3 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-500 transition shadow-lg shadow-blue-500/30 uppercase text-xs tracking-wider transform hover:scale-105">
            Generate Particles
        </button>
      </div>
    </div>
  );
};

export default DrawingCanvas;