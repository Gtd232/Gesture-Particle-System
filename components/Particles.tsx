import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleData } from '../types';

interface ParticlesProps {
  data: ParticleData;
  expansion: number; // 0 to 1
  color: string;
  size: number;
  turbulence: number; // Speed multiplier for noise
}

// Vertex Shader
const vertexShader = `
  uniform float uTime;
  uniform float uExpansion; 
  uniform float uSize;
  uniform float uTurbulence;

  attribute vec3 aRandomPos;
  attribute float aColorVar; // Random value 0.0 to 1.0 per particle

  varying vec3 vPos;
  varying float vColorVar;

  // Simple pseudo-random noise function
  // Based on standard GLSL noise
  float random(vec3 scale, float seed) {
    return fract(sin(dot(gl_Position.xyz + seed, scale)) * 43758.5453 + seed);
  }

  void main() {
    vPos = position;
    vColorVar = aColorVar;

    // Organic movement noise
    float noiseFreq = 1.5;
    float noiseAmp = 0.1;
    
    // Scale time by turbulence factor
    float time = uTime * uTurbulence;

    float noiseX = sin(position.y * noiseFreq + time * 0.8) * noiseAmp;
    float noiseY = cos(position.x * noiseFreq + time * 0.7) * noiseAmp;
    float noiseZ = sin(position.z * noiseFreq + time * 0.6) * noiseAmp;
    
    vec3 floatingPos = position + vec3(noiseX, noiseY, noiseZ);

    // Interpolate between formed shape (floatingPos) and explosion (aRandomPos)
    vec3 finalPos = mix(floatingPos, aRandomPos, uExpansion);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation (smaller, sharper particles)
    // Reduce scale factor for crisper look
    gl_PointSize = uSize * (250.0 / -mvPosition.z);
  }
`;

// Fragment Shader
const fragmentShader = `
  uniform vec3 uColor;
  varying float vColorVar;

  void main() {
    // Distance from center of point (0.0 to 0.5)
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;

    // Harder edge for clearer particles
    float glow = 1.0 - (r * 2.0);
    glow = smoothstep(0.0, 1.0, glow); // Smooth but cleaner edge

    // Color variation
    // Mix base color with a slightly lighter/shifted version based on vColorVar
    // This gives depth so it looks like "sand" or "dust" rather than flat pixels
    vec3 variedColor = mix(uColor * 0.8, uColor * 1.5, vColorVar);
    
    gl_FragColor = vec4(variedColor, glow);
  }
`;

const Particles: React.FC<ParticlesProps> = ({ data, expansion, color, size, turbulence }) => {
  const meshRef = useRef<THREE.Points>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  // Memoize geometry attributes
  // Dependent on data.id to ensure recalculation when shape changes
  const { randomPositions, colorVars } = useMemo(() => {
    const count = data.count;
    
    const rPos = new Float32Array(count * 3);
    const cVar = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Random spread in a larger volume for explosion
      // Wide dispersion
      rPos[i * 3] = (Math.random() - 0.5) * 40; 
      rPos[i * 3 + 1] = (Math.random() - 0.5) * 40; 
      rPos[i * 3 + 2] = (Math.random() - 0.5) * 40; 

      // Random color variation
      cVar[i] = Math.random();
    }
    return { randomPositions: rPos, colorVars: cVar };
  }, [data.id, data.count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uExpansion: { value: 0 },
    uColor: { value: new THREE.Color(color) },
    uSize: { value: size },
    uTurbulence: { value: turbulence }
  }), []);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      shaderRef.current.uniforms.uExpansion.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uExpansion.value,
        expansion,
        0.1
      );
      shaderRef.current.uniforms.uColor.value.set(color);
      shaderRef.current.uniforms.uSize.value = size;
      shaderRef.current.uniforms.uTurbulence.value = turbulence;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={data.count}
          array={data.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandomPos"
          count={data.count}
          array={randomPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aColorVar"
          count={data.count}
          array={colorVars}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Particles;