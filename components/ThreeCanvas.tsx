'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function ThreeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let particles: THREE.Points;
    let animationFrameId: number;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
      camera.position.z = 120;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.style.display = 'block';
      
      container.appendChild(renderer.domElement);
    } catch (e) {
      console.error('WebGL is not supported in this browser context.', e);
      // Safe set state inside effect using setTimeout to prevent synchronous cascade warning
      const timer = setTimeout(() => setError(true), 0);
      return () => clearTimeout(timer);
    }

    // 1. Particle Constellation Setup
    const particleCount = 1800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color('#FF5E36'); // volcanic-orange
    const color2 = new THREE.Color('#FFAE21'); // volcanic-amber
    const tempColor = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      // Celestial spherical galaxy arrangement
      const r = 25 + Math.random() * 85;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Interpolate colors along distance from core
      const pct = (r - 25) / 85;
      tempColor.lerpColors(color1, color2, pct);
      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle texture (tiny glow circles formed using shader canvas)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 16;
    pCanvas.height = 16;
    const ctx = pCanvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 16);
    }
    const texture = new THREE.CanvasTexture(pCanvas);

    const material = new THREE.PointsMaterial({
      size: 1.2,
      map: texture,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 2. Interaction Mouse Event Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX - window.innerWidth / 2) * 0.05;
      mouseY = (e.clientY - window.innerHeight / 2) * 0.05;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 3. Resize Observer for proper canvas scale bounds
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width: entryWidth, height: entryHeight } = entries[0].contentRect;
      
      const newW = entryWidth || window.innerWidth;
      const newH = entryHeight || window.innerHeight;

      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();

      renderer.setSize(newW, newH);
    });

    if (container) {
      resizeObserver.observe(container);
    }

    // 4. Smooth Render Loop
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Dampen mouse interaction
      targetX += (mouseX - targetX) * 0.04;
      targetY += (mouseY - targetY) * 0.04;

      particles.rotation.y += 0.0012;
      particles.rotation.x = targetY * 0.006;
      particles.rotation.z = targetX * 0.006;

      // Subtle slow heartbeat contraction
      const time = Date.now() * 0.0006;
      material.size = 1.0 + Math.sin(time) * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    // 5. Cleanup Resources
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
      if (renderer && renderer.domElement && container) {
        try {
          container.removeChild(renderer.domElement);
          renderer.dispose();
        } catch (err) {
          // Silent catch
        }
      }
    };
  }, []);

  if (error) {
    return (
      <div className="absolute inset-0 bg-mesh-dark opacity-40 pointer-events-none -z-10" />
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 pointer-events-none z-[2] overflow-hidden" 
    />
  );
}
