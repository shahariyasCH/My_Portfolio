"use client";

import React, { useEffect, useRef } from "react";

interface Point3D {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  color: string;
  size: number;
}

export default function Hero3DCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0.2;
    let targetRotY = 0;
    let currentRotX = 0.2;
    let currentRotY = 0;

    const colors = ["#4f46e5", "#0284c7", "#7c3aed", "#0ea5e9", "#6366f1"];

    // Generate 3D points on an icosahedral / Fibonacci sphere + outer floating data ring
    const points: Point3D[] = [];
    const sphereCount = 46;
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < sphereCount; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / sphereCount);
      const radius = i % 3 === 0 ? 185 : 150;
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      points.push({
        x,
        y,
        z,
        baseX: x,
        baseY: y,
        baseZ: z,
        color: colors[i % colors.length],
        size: i % 4 === 0 ? 4.2 : 2.6,
      });
    }

    // Outer orbital data ring nodes
    const ringCount = 18;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2;
      const radius = 235;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius * 0.35;
      const z = Math.sin(angle) * radius * 0.85;
      points.push({
        x,
        y,
        z,
        baseX: x,
        baseY: y,
        baseZ: z,
        color: i % 2 === 0 ? "#0ea5e9" : "#8b5cf6",
        size: 3.0,
      });
    }

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const relY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      mouseX = relX;
      mouseY = relY;
      targetRotX = 0.25 + mouseY * 0.65;
    };

    window.addEventListener("mousemove", handleMouseMove);

    let time = 0;

    const render = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      targetRotY += 0.0045 + mouseX * 0.008;
      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);
      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);

      // Anchor 3D sphere center gently on the right half on desktop, center on mobile
      const centerX = width >= 1024 ? width * 0.72 : width * 0.5;
      const centerY = width >= 1024 ? height * 0.5 : height * 0.35;
      const fov = 540;

      const projected = points.map((p, idx) => {
        // Subtle 3D breathing wave
        const wave = Math.sin(time * 2 + idx * 0.4) * 6;
        const px = p.baseX + (p.baseX / 200) * wave;
        const py = p.baseY + (p.baseY / 200) * wave;
        const pz = p.baseZ + (p.baseZ / 200) * wave;

        // Rotate Y
        const x1 = px * cosY - pz * sinY;
        const z1 = pz * cosY + px * sinY;
        // Rotate X
        const y2 = py * cosX - z1 * sinX;
        const z2 = z1 * cosX + py * sinX;

        const scale = fov / (fov + z2 + 240);
        return {
          screenX: centerX + x1 * scale,
          screenY: centerY + y2 * scale,
          z: z2,
          scale,
          color: p.color,
          size: p.size,
          idx,
        };
      });

      // Draw 3D synaptic edges between nearby nodes
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dx = a.screenX - b.screenX;
          const dy = a.screenY - b.screenY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 105) {
            const avgScale = (a.scale + b.scale) * 0.5;
            const alpha = (1 - dist / 105) * 0.24 * avgScale;
            ctx.beginPath();
            ctx.moveTo(a.screenX, a.screenY);
            ctx.lineTo(b.screenX, b.screenY);
            ctx.strokeStyle = `rgba(79, 70, 229, ${Math.max(0.02, Math.min(0.28, alpha))})`;
            ctx.lineWidth = Math.max(0.5, 1.1 * avgScale);
            ctx.stroke();
          }
        }
      }

      // Depth-sort back to front
      projected.sort((a, b) => b.z - a.z);

      // Draw 3D glowing nodes
      for (const node of projected) {
        const radius = Math.max(1.2, node.size * node.scale);
        const alpha = Math.max(0.18, Math.min(0.85, (node.scale - 0.45) * 1.4));

        // Soft outer glow
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, radius * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${alpha * 0.14})`;
        ctx.fill();

        // Core node
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, radius, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
      aria-hidden="true"
    />
  );
}
