import * as THREE from 'three';
import { ParticleData } from '../types';

// Helper to generate a unique ID
const uuid = () => Math.random().toString(36).substring(2, 9);

// Generate a default sphere shape
export const generateDefaultShape = (count: number): ParticleData => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 4 * Math.sqrt(Math.random()); 
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);
    
    const radiusScale = Math.random() > 0.5 ? 1 : Math.cbrt(Math.random());
    
    positions[i * 3] = r * radiusScale * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * radiusScale * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * radiusScale * Math.cos(phi);
  }
  return {
    id: 'default-sphere',
    positions,
    count
  };
};

// Convert image data to particle positions
export const processImageToPoints = (
  imageData: ImageData, 
  threshold: number = 200, // Higher threshold because we check if brightness < threshold
  densityStep: number = 2
): ParticleData => {
  const points: number[] = [];
  const { width, height, data } = imageData;
  
  // Center offsets
  const cx = width / 2;
  const cy = height / 2;

  // Scale factor to fit in 3D view
  const targetSize = 8;
  const scale = targetSize / Math.max(width, height);

  for (let y = 0; y < height; y += densityStep) {
    for (let x = 0; x < width; x += densityStep) {
      const index = (y * width + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const alpha = data[index + 3];

      // Calculate brightness
      const brightness = (r + g + b) / 3;

      // Logic: If pixel is visible AND DARK (Binarization logic)
      // We assume white/transparent is empty space, Dark is particle
      if (alpha > 20 && brightness < threshold) {
        // Add some jitter to avoid grid-like artifacts
        const jitterX = (Math.random() - 0.5) * densityStep * 0.5;
        const jitterY = (Math.random() - 0.5) * densityStep * 0.5;

        // Invert Y because canvas Y is down, 3D Y is up
        points.push((x - cx + jitterX) * scale);     // x
        points.push(-(y - cy + jitterY) * scale);    // y
        points.push((Math.random() - 0.5) * 0.2);    // z (Flatter for 2D images, slight depth)
      }
    }
  }

  return {
    id: uuid(),
    positions: new Float32Array(points),
    count: points.length / 3
  };
};

export const getImageDataFromSrc = (src: string): Promise<ImageData> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const maxSize = 512;
      let width = img.width;
      let height = img.height;
      
      if (width > maxSize || height > maxSize) {
        const ratio = Math.min(maxSize / width, maxSize / height);
        width *= ratio;
        height *= ratio;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('No context');
      
      // Draw WHITE bg first (so transparent PNGs become white = empty space)
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw image
      ctx.drawImage(img, 0, 0, width, height);
      
      resolve(ctx.getImageData(0, 0, canvas.width, canvas.height));
    };
    img.onerror = reject;
    img.src = src;
  });
};