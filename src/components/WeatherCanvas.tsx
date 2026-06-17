import React, { useEffect, useRef, useState } from 'react';
import { WeatherType } from '../types';

interface WeatherCanvasProps {
  weather: WeatherType;
}

// Particle structures
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  // Specific properties for weather
  angle?: number;
  spinSpeed?: number;
  wobble?: number;
  wobbleSpeed?: number;
  scaleX?: number;
  scaleY?: number;
}

interface Cloud {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
}

interface Lightning {
  active: boolean;
  intensity: number;
  points: { x: number; y: number }[];
  duration: number; // in frames
}

export const WeatherCanvas: React.FC<WeatherCanvasProps> = ({ weather }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  
  // Track dimensions in state
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [reducedMotion, setReducedMotion] = useState(false);

  // Initialize accessibility media query list
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    
    const listener = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  // Use ResizeObserver for precise container sizing
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      
      // Update canvas state with appropriate size, avoiding subpixel values
      setDimensions({
        width: Math.floor(width),
        height: Math.floor(height),
      });
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Keep a ref of dimensions so the live loop can access it instantly without stale state closures
  const dimsRef = useRef(dimensions);
  useEffect(() => {
    dimsRef.current = dimensions;
    if (canvasRef.current) {
      canvasRef.current.width = dimensions.width;
      canvasRef.current.height = dimensions.height;
    }
  }, [dimensions]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Local state within the hooks closure for the active weather simulation
    let particles: Particle[] = [];
    let clouds: Cloud[] = [];
    let activeLightning: Lightning = { active: false, intensity: 0, points: [], duration: 0 };
    let time = 0;

    // Helper functions to populate items
    const initSimulation = () => {
      const { width, height } = dimsRef.current;
      particles = [];
      clouds = [];
      time = 0;

      const particleMultiplier = reducedMotion ? 0.2 : 1.0;

      if (weather === 'idle') {
        // Ambient Starfield/Digital waves
        const count = Math.floor((width * height) / 15000) * particleMultiplier;
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.15,
            vy: (Math.random() - 0.5) * 0.15,
            size: Math.random() * 2 + 0.5,
            alpha: Math.random() * 0.5 + 0.1,
            color: 'rgba(255, 255, 255, 0.4)',
          });
        }
      } else if (weather === 'sunny') {
        // Glowing warm light dust particles
        const count = Math.floor(80 * particleMultiplier);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -Math.random() * 0.5 - 0.15, // Float upward
            size: Math.random() * 5 + 2.0,
            alpha: Math.random() * 0.7 + 0.3,
            color: Math.random() > 0.4 ? 'rgba(253, 224, 71, 0.5)' : 'rgba(251, 146, 60, 0.4)', // Yellow / Orange glow
          });
        }
        // Floating cute clouds
        const cloudCount = Math.floor(4 * particleMultiplier) || 1;
        for (let i = 0; i < cloudCount; i++) {
          clouds.push({
            x: Math.random() * width,
            y: Math.random() * (height * 0.3) + 50,
            size: Math.random() * 80 + 60,
            speed: Math.random() * 0.18 + 0.05,
            opacity: Math.random() * 0.25 + 0.22,
          });
        }
      } else if (weather === 'rainy' || weather === 'thunderstorm') {
        // Fast Angled Raindrops
        const count = Math.floor((weather === 'thunderstorm' ? 260 : 180) * particleMultiplier);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * -height, // start above view
            vx: -Math.random() * 2.0 - 0.8, // tilt leftwards
            vy: Math.random() * 12 + (weather === 'thunderstorm' ? 14 : 9), // Fast downward
            size: Math.random() * 2.5 + 1.2,
            alpha: Math.random() * 0.5 + 0.45,
            color: 'rgba(186, 230, 253, 0.82)', // Bright blue raindrops
            angle: Math.random() * Math.PI, // Splash animation status
          });
        }
      } else if (weather === 'snowy') {
        // Sinusoidal drifting snowflakes
        const count = Math.floor(200 * particleMultiplier);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: Math.random() * 1.0 + 0.4, // slow glide
            size: Math.random() * 6.0 + 2.0,
            alpha: Math.random() * 0.6 + 0.4,
            color: 'rgba(255, 255, 255, 0.95)',
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: Math.random() * 0.02 + 0.015,
          });
        }
      } else if (weather === 'spring') {
        // Fluttering Pink Cherry Blossoms (Sakura)
        const count = Math.floor(85 * particleMultiplier);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * -height,
            vx: Math.random() * 1.0 + 0.5, // float to the right
            vy: Math.random() * 1.1 + 0.6, // float elegantly downwards
            size: Math.random() * 10 + 6,
            alpha: Math.random() * 0.75 + 0.25,
            color: Math.random() > 0.4 ? 'rgba(251, 180, 218, 0.95)' : 'rgba(244, 115, 160, 0.9)', // Saturated pink/soft magenta petals
            angle: Math.random() * Math.PI * 2,
            spinSpeed: (Math.random() - 0.5) * 0.04,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: Math.random() * 0.015 + 0.012,
          });
        }
      } else if (weather === 'autumn') {
        // Deciduous falling spinning maple-styled leaves
        const count = Math.floor(65 * particleMultiplier);
        const leafColors = [
          'rgba(249, 115, 22, 0.95)',  // Orange
          'rgba(234, 179, 8, 0.95)',  // Yellow
          'rgba(220, 38, 38, 0.9)',   // Bright Red
          'rgba(180, 83, 9, 0.85)',   // Rust Brown
        ];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * -height - 50,
            vx: (Math.random() - 0.5) * 0.8 - 0.3, // Drift slightly left
            vy: Math.random() * 1.0 + 0.8,
            size: Math.random() * 14 + 8,
            alpha: Math.random() * 0.85 + 0.15,
            color: leafColors[Math.floor(Math.random() * leafColors.length)],
            angle: Math.random() * Math.PI * 2,
            spinSpeed: (Math.random() - 0.5) * 0.05,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: Math.random() * 0.018 + 0.012,
            scaleY: Math.random() * 0.6 + 0.4,
          });
        }
      }
    };

    initSimulation();

    // Generate procedural lightning bolt lines
    const buildLightningBolt = (startX: number, startY: number): { x: number; y: number }[] => {
      const points = [{ x: startX, y: startY }];
      let currentX = startX;
      let currentY = startY;
      const { height, width } = dimsRef.current;
      
      const segmentsCount = 12;
      const segmentHeight = height / segmentsCount;

      for (let i = 0; i < segmentsCount; i++) {
        currentY += segmentHeight + (Math.random() - 0.2) * 10;
        // Jagged steps left-right
        currentX += (Math.random() - 0.5) * (width * 0.12);
        points.push({ x: currentX, y: currentY });
        
        if (currentY >= height) break;
      }
      return points;
    };

    // Render loop
    const animate = () => {
      const { width, height } = dimsRef.current;
      time++;
      
      // Clear canvas with customized transparency to allow CSS gradients behind
      ctx.clearRect(0, 0, width, height);

      // --- RENDERING CLIMATE ACTIONS ---

      if (weather === 'idle') {
        // Starfield update
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          // Pulse stars
          p.alpha = 0.15 + Math.abs(Math.sin((time * 0.01) + p.x)) * 0.45;

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      else if (weather === 'sunny') {
        // 1. Radiant Glowing Sun Rays (Atmospheric light)
        if (!reducedMotion) {
          const sunX = width - 40;
          const sunY = 40;
          const maxRadius = Math.max(width, height) * 0.6;
          
          ctx.save();
          // Halo glow
          const radialGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, maxRadius);
          radialGlow.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
          radialGlow.addColorStop(0.3, 'rgba(251, 191, 36, 0.22)');
          radialGlow.addColorStop(0.6, 'rgba(249, 115, 22, 0.08)');
          radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.fillStyle = radialGlow;
          ctx.beginPath();
          ctx.arc(sunX, sunY, maxRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
 
          // Elegant soft rotating light beams
          const beams = 8;
          ctx.save();
          ctx.translate(sunX, sunY);
          ctx.rotate(time * 0.001);
          
          for (let i = 0; i < beams; i++) {
            ctx.rotate((Math.PI * 2) / beams);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-40, maxRadius);
            ctx.lineTo(40, maxRadius);
            ctx.closePath();
            
            const beamGrad = ctx.createLinearGradient(0, 0, 0, maxRadius);
            beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.15)');
            beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = beamGrad;
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. Slow White Ambient Clouds
        clouds.forEach((cloud) => {
          cloud.x += cloud.speed;
          if (cloud.x - cloud.size * 2 > width) {
            cloud.x = -cloud.size * 2;
            cloud.y = Math.random() * (height * 0.3) + 50;
          }

          ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`;
          ctx.beginPath();
          // Draw standard composite cloud shapes
          const cx = cloud.x;
          const cy = cloud.y;
          const cs = cloud.size;
          ctx.arc(cx, cy, cs * 0.5, 0, Math.PI * 2);
          ctx.arc(cx + cs * 0.35, cy - cs * 0.15, cs * 0.45, 0, Math.PI * 2);
          ctx.arc(cx + cs * 0.7, cy, cs * 0.4, 0, Math.PI * 2);
          ctx.arc(cx + cs * 0.35, cy + cs * 0.1, cs * 0.4, 0, Math.PI * 2);
          ctx.fill();
        });

        // 3. Floating rising heat solar dust particles
        particles.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx;
          
          // Recycle particles that hit boundary
          if (p.y < -p.size) {
            p.y = height + p.size;
            p.x = Math.random() * width;
          }
          
          ctx.save();
          // Simple golden glow halo around individual warm dust spec
          ctx.shadowBlur = p.size * 2;
          ctx.shadowColor = 'rgba(253, 224, 71, 0.5)';
          ctx.fillStyle = `rgba(253, 224, 71, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      else if (weather === 'rainy' || weather === 'thunderstorm') {
        const isThunder = weather === 'thunderstorm';

        // 1. Procedural Lightning Engine (Thunderstorm specific)
        if (isThunder && !reducedMotion) {
          // Trigger lightning every 90-210 frames roughly
          if (!activeLightning.active && Math.random() < 0.007) {
            const startX = Math.random() * width * 0.8 + width * 0.1;
            activeLightning = {
              active: true,
              intensity: Math.random() * 0.6 + 0.4,
              points: buildLightningBolt(startX, 0),
              duration: Math.floor(Math.random() * 12) + 6,
            };
          }

          if (activeLightning.active) {
            activeLightning.duration--;

            // Fast strobe flickers (first half is brightest)
            const flashVal = Math.random() > 0.3 ? activeLightning.intensity : 0;
            
            // Draw sky-wide white/purple atmospheric flash overlay
            ctx.fillStyle = `rgba(186, 230, 253, ${flashVal * 0.22})`; // icey blue tint
            ctx.fillRect(0, 0, width, height);

            // Draw actual jagged lightning bolt details
            ctx.save();
            ctx.strokeStyle = `rgba(255, 255, 255, ${flashVal * 0.95})`;
            ctx.lineWidth = Math.random() * 3.5 + 1.5;
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'rgba(156, 163, 255, 0.8)';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'miter';

            ctx.beginPath();
            const boltPoints = activeLightning.points;
            if (boltPoints.length > 0) {
              ctx.moveTo(boltPoints[0].x, boltPoints[0].y);
              for (let i = 1; i < boltPoints.length; i++) {
                ctx.lineTo(boltPoints[i].x, boltPoints[i].y);
              }
            }
            ctx.stroke();

            // Draw small side branches
            if (boltPoints.length > 6 && Math.random() > 0.4) {
              ctx.lineWidth = ctx.lineWidth * 0.5;
              ctx.beginPath();
              // branch out of middle node
              const rootIdx = 4;
              ctx.moveTo(boltPoints[rootIdx].x, boltPoints[rootIdx].y);
              let bx = boltPoints[rootIdx].x;
              let by = boltPoints[rootIdx].y;
              for (let j = 0; j < 4; j++) {
                bx += (Math.random() - 0.2) * 35;
                by += 30;
                ctx.lineTo(bx, by);
              }
              ctx.stroke();
            }

            ctx.restore();

            if (activeLightning.duration <= 0) {
              activeLightning.active = false;
            }
          }
        }

        // 2. Fall and Splashes for Raindrops
        particles.forEach((p) => {
          // If splash animation is in progress, skip movement and just fade circle out
          if (p.angle !== undefined && p.angle > 0) {
            p.angle += 0.08; // advance frame
            ctx.strokeStyle = `rgba(156, 163, 175, ${Math.max(0, 0.4 - p.angle * 0.15)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            // concentric circle splash
            ctx.ellipse(p.x, p.y, p.size * 6 * p.angle, p.size * 1.5 * p.angle, 0, 0, Math.PI * 2);
            ctx.stroke();

            if (p.angle > 2.5) {
              // recycle raindrop completely
              p.y = Math.random() * -100;
              p.x = Math.random() * width;
              p.vy = Math.random() * 10 + (isThunder ? 12 : 8);
              p.angle = 0; // reset
            }
            return;
          }

          // Normal raindrop falling
          p.x += p.vx;
          p.y += p.vy;

          // Splash triggers at hitting the bottom range
          if (p.y >= height - 8) {
            if (reducedMotion) {
              // recycle immediately to avoid splash calculations
              p.y = 0;
              p.x = Math.random() * width;
            } else {
              p.y = height - 6; // snap to water bounds
              p.angle = 0.1; // trigger splash
            }
            return;
          }

          // Offscreen left/right recycling
          if (p.x < -10) {
            p.x = width;
          }

          // Draw linear droplet
          ctx.strokeStyle = `rgba(147, 197, 253, ${p.alpha})`; // glowing raindrop cyan blue tint
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + p.vy * 1.4);
          ctx.stroke();
        });
      }

      else if (weather === 'snowy') {
        // Draw frosty vignettes
        if (!reducedMotion) {
          const radialFrost = ctx.createRadialGradient(width/2, height/2, width/4, width/2, height/2, Math.max(width, height)*0.7);
          radialFrost.addColorStop(0, 'rgba(0, 0, 0, 0)');
          radialFrost.addColorStop(0.7, 'rgba(239, 246, 255, 0.04)');
          radialFrost.addColorStop(1, 'rgba(219, 234, 254, 0.18)');
          
          ctx.fillStyle = radialFrost;
          ctx.fillRect(0, 0, width, height);
        }

        // Snowy particle physics
        particles.forEach((p) => {
          if (p.wobble !== undefined && p.wobbleSpeed !== undefined) {
            p.wobble += p.wobbleSpeed;
            p.x += Math.sin(p.wobble) * 0.4 + p.vx; // drifting sway
          } else {
            p.x += p.vx;
          }
          p.y += p.vy;

          if (p.y > height) {
            p.y = -p.size;
            p.x = Math.random() * width;
          }
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;

          // Cute frosty dots
          ctx.fillStyle = p.color;
          ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
          ctx.shadowBlur = p.size;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0; // reset shadow
        });
      }

      else if (weather === 'spring') {
        // Sakura petal flutter
        particles.forEach((p) => {
          if (p.wobble !== undefined && p.wobbleSpeed !== undefined) {
            p.wobble += p.wobbleSpeed;
            p.x += Math.sin(p.wobble) * 0.5 + p.vx;
          } else {
            p.x += p.vx;
          }
          p.y += p.vy;
          if (p.angle !== undefined && p.spinSpeed !== undefined) {
            p.angle += p.spinSpeed;
          }

          // Recycling boundaries
          if (p.y > height + p.size || p.x > width + p.size) {
            p.y = -Math.random() * 50 - p.size;
            p.x = Math.random() * width * 0.7 - (width * 0.1);
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          if (p.angle !== undefined) {
            ctx.rotate(p.angle);
          }
          ctx.fillStyle = p.color;

          // Procedural path representing double pointed sakura leaf
          ctx.beginPath();
          // Draw standard cherry petal shape using bezier curves
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.6, -p.size * 0.6, p.size * 0.8, p.size * 0.1, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.1, -p.size * 0.6, -p.size * 0.6, 0, -p.size);
          ctx.closePath();
          ctx.fill();

          // Delicate vein down center of petal
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(0, p.size * 0.82);
          ctx.stroke();

          ctx.restore();
        });
      }

      else if (weather === 'autumn') {
        // Falling oak and maple styled leaves
        particles.forEach((p) => {
          if (p.wobble !== undefined && p.wobbleSpeed !== undefined) {
            p.wobble += p.wobbleSpeed;
            p.x += Math.sin(p.wobble) * 0.7 + p.vx;
          } else {
            p.x += p.vx;
          }
          p.y += p.vy;
          if (p.angle !== undefined && p.spinSpeed !== undefined) {
            p.angle += p.spinSpeed;
          }

          if (p.y > height + p.size || p.x < -p.size || p.x > width) {
            p.y = -Math.random() * 60 - p.size;
            p.x = Math.random() * width;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          if (p.angle !== undefined) {
            ctx.rotate(p.angle);
          }
          if (p.scaleY !== undefined) {
            ctx.scale(1.0, p.scaleY); // gives lovely flip-over tumbling sensation
          }
          ctx.fillStyle = p.color;

          // Simple 3-lobed deciduous maple leaf shape path
          // Centered on 0,0
          ctx.beginPath();
          const s = p.size;
          ctx.moveTo(0, -s); // top point
          ctx.lineTo(s * 0.3, -s * 0.4);
          ctx.lineTo(s * 0.8, -s * 0.1); // right lobe
          ctx.lineTo(s * 0.3, s * 0.15);
          ctx.lineTo(s * 0.5, s * 0.7); // bottom right lobe
          ctx.lineTo(0, s * 0.4); // stem base fold
          ctx.lineTo(-s * 0.5, s * 0.7); // bottom left lobe
          ctx.lineTo(-s * 0.3, s * 0.15);
          ctx.lineTo(-s * 0.8, -s * 0.1); // left lobe
          ctx.lineTo(-s * 0.3, -s * 0.4);
          ctx.closePath();
          ctx.fill();

          // Leaf veins
          ctx.strokeStyle = 'rgba(0,0,0,0.12)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.5);
          ctx.lineTo(0, -s); // central vein
          ctx.moveTo(0, s * 0.2);
          ctx.lineTo(s * 0.6, -s * 0.05); // side branch
          ctx.moveTo(0, s * 0.2);
          ctx.lineTo(-s * 0.6, -s * 0.05); // side branch
          ctx.stroke();

          ctx.restore();
        });
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    // Begin looping
    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [weather, reducedMotion]);

  return (
    <div
      ref={containerRef}
      id="weather-canvas-container"
      className="absolute inset-0 pointer-events-none z-10 w-full h-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        id="weather-simulation-canvas"
        className="w-full h-full opacity-90 transition-opacity duration-1000"
      />
    </div>
  );
};
