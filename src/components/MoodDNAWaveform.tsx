"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Sparkles, Music } from "lucide-react";

export function MoodDNAWaveform({ score, label }: { score: number; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let offset = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Determine colors based on score
      const color1 = score > 7 ? "#22d3ee" : score > 4 ? "#6366f1" : "#ef4444";
      const color2 = score > 7 ? "#6366f1" : score > 4 ? "#22d3ee" : "#991b1b";

      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color1;

      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + 
          Math.sin(x * 0.02 + offset) * (score * 5) + 
          Math.cos(x * 0.05 + offset) * (score * 2);
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Second Wave
      ctx.beginPath();
      ctx.strokeStyle = color2;
      ctx.globalAlpha = 0.5;
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + 
          Math.cos(x * 0.03 - offset) * (score * 4) + 
          Math.sin(x * 0.04 - offset) * (score * 3);
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      offset += 0.05;
      animationFrameId = window.requestAnimationFrame(render);
    };

    render();
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [score]);

  return (
    <div className="relative w-full h-32 glass-card bg-secondary/50 border-border overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 opacity-50" />
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={128} 
        className="w-full h-full"
      />
      
      <div className="absolute top-4 left-4 flex flex-col">
         <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Daily Mood DNA</span>
         <span className="text-xl font-bold tracking-tight">{label} • {score}/10</span>
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1 bg-background/50 rounded-full border border-border text-[10px] font-bold uppercase tracking-widest">
         <Music className="w-3 h-3 text-accent" />
         Personalizing Vibe...
      </div>
      
      <motion.div 
        animate={{ scale: [1, 1.1, 1] }} 
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute top-4 right-4"
      >
         <Sparkles className="w-4 h-4 text-accent glow-cyan" />
      </motion.div>
    </div>
  );
}
