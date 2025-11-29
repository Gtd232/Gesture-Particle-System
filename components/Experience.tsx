import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import Particles from './Particles';
import { ParticleData, ParticleSettings } from '../types';

interface ExperienceProps {
  particleData: ParticleData;
  settings: ParticleSettings;
}

const SceneContent: React.FC<ExperienceProps> = ({ particleData, settings }) => {
  const groupRef = useRef<any>(null);

  useFrame((state) => {
    // Conditional rotation
    if (groupRef.current && settings.autoRotate) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <>
      <OrbitControls makeDefault enablePan={false} maxDistance={20} minDistance={2} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <group ref={groupRef}>
        {/* IMPORTANT: The key prop forces React to destroy and recreate the component when ID changes.
            This ensures the WebGL attributes are completely rebuilt for the new shape. */}
        <Particles 
          key={particleData.id}
          data={particleData} 
          expansion={settings.expansion}
          color={settings.color}
          size={settings.size}
          turbulence={settings.turbulence}
        />
      </group>
    </>
  );
};

const Experience: React.FC<ExperienceProps> = (props) => {
  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 60 }}
      dpr={[1, 2]} // Handle high DPI
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#050505']} />
      <SceneContent {...props} />
    </Canvas>
  );
};

export default Experience;