import React from 'react';
import { Settings2, Upload, PenTool, RefreshCcw, Hand, Maximize2, Video, VideoOff, Eye, EyeOff, RotateCw, Wind } from 'lucide-react';
import { ParticleSettings } from '../types';

interface InterfaceProps {
  settings: ParticleSettings;
  setSettings: React.Dispatch<React.SetStateAction<ParticleSettings>>;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDrawMode: () => void;
  onReset: () => void;
  gestureActive: boolean;
  showUI: boolean;
  setShowUI: (val: boolean) => void;
  showCam: boolean;
  setShowCam: (val: boolean) => void;
  toggleFullscreen: () => void;
}

const Interface: React.FC<InterfaceProps> = ({ 
  settings, 
  setSettings, 
  onUpload, 
  onDrawMode, 
  onReset,
  gestureActive,
  showUI,
  setShowUI,
  showCam,
  setShowCam,
  toggleFullscreen
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-4">
      
      {/* Top Bar for Toggles */}
      <div className="flex justify-end gap-2 pointer-events-auto">
         <button 
           onClick={() => setShowCam(!showCam)}
           className="p-2 rounded-full bg-black/40 text-white/80 hover:bg-white/10 hover:text-white transition backdrop-blur-sm border border-white/10"
           title="Toggle Camera View"
         >
           {showCam ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
         </button>
         <button 
           onClick={() => setShowUI(!showUI)}
           className="p-2 rounded-full bg-black/40 text-white/80 hover:bg-white/10 hover:text-white transition backdrop-blur-sm border border-white/10"
           title="Toggle Settings Panel"
         >
           {showUI ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
         </button>
         <button 
           onClick={toggleFullscreen}
           className="p-2 rounded-full bg-black/40 text-white/80 hover:bg-white/10 hover:text-white transition backdrop-blur-sm border border-white/10"
           title="Fullscreen"
         >
           <Maximize2 className="w-5 h-5" />
         </button>
      </div>

      {/* Main Settings Panel */}
      <div className={`self-end transition-transform duration-500 ease-in-out ${showUI ? 'translate-x-0' : 'translate-x-[120%]'}`}>
          <div className="bg-black/60 backdrop-blur-md border border-white/10 p-6 rounded-2xl w-72 pointer-events-auto shadow-2xl max-h-[80vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center gap-2 mb-6 text-white border-b border-white/10 pb-4">
                <Settings2 className="w-5 h-5 text-blue-400" />
                <h2 className="font-semibold text-lg tracking-wide">Particle Control</h2>
            </div>

            {/* Sliders */}
            <div className="space-y-6">
                
                {/* Hand Interaction Group */}
                <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <label className="text-[10px] uppercase text-gray-400 font-bold mb-2 flex justify-between">
                        <span>Gesture Expansion</span>
                        <span className="text-blue-400">{Math.round(settings.expansion * 100)}%</span>
                    </label>
                    <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.01"
                        value={settings.expansion} 
                        onChange={(e) => setSettings(p => ({ ...p, expansion: parseFloat(e.target.value) }))}
                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500">
                      <Hand className={`w-3 h-3 ${gestureActive ? 'text-green-500' : 'text-gray-500'}`} />
                      {gestureActive ? "Gesture Tracking Active" : "No Hand Detected"}
                    </div>
                </div>

                {/* Appearance Group */}
                <div>
                    <label className="text-[10px] uppercase text-gray-400 font-bold mb-2 block">
                      Visuals
                    </label>
                    
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Size</span>
                            </div>
                            <input 
                                type="range" 
                                min="0.05" 
                                max="1.0" 
                                step="0.05"
                                value={settings.size} 
                                onChange={(e) => setSettings(p => ({ ...p, size: parseFloat(e.target.value) }))}
                                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                        </div>
                        
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Color</span>
                            </div>
                            <div className="flex gap-2 items-center">
                                <input 
                                    type="color" 
                                    value={settings.color}
                                    onChange={(e) => setSettings(p => ({ ...p, color: e.target.value }))}
                                    className="w-full h-8 rounded cursor-pointer border-none bg-transparent"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scene Dynamics */}
                <div>
                    <label className="text-[10px] uppercase text-gray-400 font-bold mb-2 block">
                      Scene Dynamics
                    </label>
                    
                    <div className="space-y-4">
                        {/* Turbulence */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span className="flex items-center gap-1"><Wind className="w-3 h-3"/> Turbulence</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" 
                                max="5.0" 
                                step="0.1"
                                value={settings.turbulence} 
                                onChange={(e) => setSettings(p => ({ ...p, turbulence: parseFloat(e.target.value) }))}
                                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                            />
                        </div>

                        {/* Auto Rotate Toggle */}
                        <div className="flex items-center justify-between">
                             <span className="flex items-center gap-1 text-xs text-gray-400"><RotateCw className="w-3 h-3"/> Auto Rotate</span>
                             <button 
                                onClick={() => setSettings(p => ({ ...p, autoRotate: !p.autoRotate }))}
                                className={`w-10 h-5 rounded-full relative transition-colors ${settings.autoRotate ? 'bg-blue-600' : 'bg-gray-700'}`}
                             >
                                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.autoRotate ? 'left-6' : 'left-1'}`} />
                             </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-8 grid grid-cols-2 gap-3">
                <label className="flex flex-col items-center justify-center bg-white/5 hover:bg-white/10 p-3 rounded-xl cursor-pointer transition border border-white/5">
                    <Upload className="w-5 h-5 mb-1 text-purple-400" />
                    <span className="text-[10px] uppercase font-bold text-gray-300">Image</span>
                    <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
                </label>

                <button 
                    onClick={onDrawMode}
                    className="flex flex-col items-center justify-center bg-white/5 hover:bg-white/10 p-3 rounded-xl transition border border-white/5"
                >
                    <PenTool className="w-5 h-5 mb-1 text-pink-400" />
                    <span className="text-[10px] uppercase font-bold text-gray-300">Draw</span>
                </button>

                <button 
                    onClick={onReset}
                    className="col-span-2 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 p-3 rounded-xl transition border border-white/5 text-gray-400 hover:text-white"
                >
                    <RefreshCcw className="w-4 h-4" />
                    <span className="text-[10px] uppercase font-bold">Reset Default</span>
                </button>
            </div>
          </div>
      </div>
    </div>
  );
};

export default Interface;