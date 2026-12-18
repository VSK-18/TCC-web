import React, { useEffect, useRef } from 'react';

const HeroCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const points = [];
    const numPoints = 45;
    
    const gears = [
      { x: width * 0.12, y: height * 0.25, radius: 70, speed: 0.003, teeth: 12 },
      { x: width * 0.88, y: height * 0.75, radius: 95, speed: -0.002, teeth: 16 },
      { x: width * 0.80, y: height * 0.22, radius: 45, speed: 0.005, teeth: 8 }
    ];

    const mouse = { x: null, y: null, radius: 160 };

    for (let i = 0; i < numPoints; i++) {
      points.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 2 + 1
      });
    }

    const drawGear = (gear, angle) => {
      ctx.save();
      ctx.translate(gear.x, gear.y);
      ctx.rotate(angle);
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.05)';
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.arc(0, 0, gear.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, gear.radius * 0.6, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const spokeAngle = (Math.PI / 2) * s;
        ctx.lineTo(Math.cos(spokeAngle) * gear.radius, Math.sin(spokeAngle) * gear.radius);
        ctx.stroke();
      }

      for (let t = 0; t < gear.teeth; t++) {
        const teethAngle = (Math.PI * 2 / gear.teeth) * t;
        const toothX = Math.cos(teethAngle) * gear.radius;
        const toothY = Math.sin(teethAngle) * gear.radius;
        
        ctx.fillStyle = 'rgba(37, 99, 235, 0.05)';
        ctx.beginPath();
        ctx.arc(toothX, toothY, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      
      gears[0].x = width * 0.12;
      gears[0].y = height * 0.25;
      gears[1].x = width * 0.88;
      gears[1].y = height * 0.75;
      gears[2].x = width * 0.80;
      gears[2].y = height * 0.22;
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    let angle = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      angle += 1;
      gears.forEach(gear => {
        drawGear(gear, angle * gear.speed);
      });

      points.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.12)';
        ctx.fill();

        for (let j = idx + 1; j < points.length; j++) {
          const p2 = points[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.04 * (1 - dist / 130)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (mouse.x !== null) {
          const distToMouse = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (distToMouse < mouse.radius) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.08 * (1 - distToMouse / mouse.radius)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />;
};

export default HeroCanvas;
