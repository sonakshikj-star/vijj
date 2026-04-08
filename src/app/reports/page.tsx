"use client";

import { useState, useEffect, useCallback } from "react";
import { Gamepad2, Sparkles, Trophy, RefreshCcw, Heart, Zap, Target, MousePointer2, Ghost, Smile } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addXP } from "@/lib/gamification";

type GameType = "none" | "bubbles" | "memory";

export default function MindGymPage() {
  const [selectedGame, setSelectedGame] = useState<GameType>("none");

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black tracking-tight flex items-center justify-center gap-3">
           <Gamepad2 className="w-10 h-10 text-primary" />
           Mind Gym
        </h1>
        <p className="text-muted-foreground text-lg">Small funny games to smash stress and boost your focus.</p>
      </div>

      <AnimatePresence mode="wait">
        {selectedGame === "none" ? (
          <motion.div 
            key="selector"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <GameCard 
              title="Stress Smasher" 
              desc="Click the negative thoughts to blow them up! Satisfying popping guaranteed."
              icon={<Ghost className="w-10 h-10" />}
              color="bg-destructive"
              onClick={() => setSelectedGame("bubbles")}
            />
            <GameCard 
              title="Zen Memory" 
              desc="Match the emoji pairs. Improves focus and memory retention."
              icon={<Sparkles className="w-10 h-10" />}
              color="bg-primary"
              onClick={() => setSelectedGame("memory")}
            />
          </motion.div>
        ) : selectedGame === "bubbles" ? (
          <BubbleSmasher key="bubbles" onExit={() => setSelectedGame("none")} />
        ) : (
          <EmojiMemory key="memory" onExit={() => setSelectedGame("none")} />
        )}
      </AnimatePresence>
    </div>
  );
}

function GameCard({ title, desc, icon, color, onClick }: any) {
  return (
    <Card 
      className="glass-card border-none bg-secondary/30 hover:bg-secondary/50 cursor-pointer transition-all hover:-translate-y-2 group overflow-hidden"
      onClick={onClick}
    >
       <CardContent className="p-8 flex flex-col items-center text-center gap-6 relative">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
             {icon}
          </div>
          <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center text-white glow shadow-2xl transition-transform group-hover:rotate-12", color)}>
             {icon}
          </div>
          <div>
             <h3 className="text-2xl font-black mb-2">{title}</h3>
             <p className="text-muted-foreground font-medium text-sm leading-relaxed">{desc}</p>
          </div>
          <Button className="w-full bg-background/50 border-border border hover:bg-primary hover:text-white rounded-xl font-bold">Launch Game</Button>
       </CardContent>
    </Card>
  );
}

/**
 * GAME 1: BUBBLE SMASHER
 */
function BubbleSmasher({ onExit }: { onExit: () => void }) {
  const [bubbles, setBubbles] = useState<any[]>([]);
  const [score, setScore] = useState(0);
  const stressWords = ["Exams", "Deadlines", "Calculus", "Placement", "Anxiety", "Lack of Sleep", "Social Pressure"];

  const spawnBubble = useCallback(() => {
    const word = stressWords[Math.floor(Math.random() * stressWords.length)];
    const newBubble = {
      id: Math.random(),
      word,
      x: Math.random() * 80 + 10,
      y: 110,
      size: Math.random() * 40 + 60,
      speed: Math.random() * 2 + 1
    };
    setBubbles(prev => [...prev, newBubble]);
  }, []);

  useEffect(() => {
    const interval = setInterval(spawnBubble, 1200);
    return () => clearInterval(interval);
  }, [spawnBubble]);

  const popBubble = (id: number) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
    setScore(s => s + 1);
    if ((score + 1) % 10 === 0) addXP(20);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="relative w-full h-[600px] glass-card bg-secondary/5 border-none overflow-hidden rounded-3xl"
    >
       {/* Game UI */}
       <div className="absolute top-6 left-6 z-10 flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onExit} className="rounded-xl bg-background/50">Exit</Button>
          <div className="px-4 py-2 bg-primary/20 rounded-xl border border-primary/30 font-black text-primary">Smashed: {score}</div>
       </div>

       <AnimatePresence>
          {bubbles.map(bubble => (
            <motion.button
              key={bubble.id}
              initial={{ y: 600, x: `${bubble.x}%`, opacity: 0, scale: 0 }}
              animate={{ y: -100, x: `${bubble.x}%`, opacity: 1, scale: 1 }}
              exit={{ scale: 2, opacity: 0 }}
              transition={{ duration: 10 / bubble.speed, ease: "linear" }}
              onAnimationComplete={() => setBubbles(prev => prev.filter(b => b.id !== bubble.id))}
              onClick={() => popBubble(bubble.id)}
              style={{ width: bubble.size, height: bubble.size }}
              className="absolute bg-destructive/10 border-2 border-destructive/30 rounded-full flex items-center justify-center p-2 text-[10px] font-black uppercase text-destructive glow shadow-xl hover:bg-destructive/20 active:scale-90 transition-colors cursor-pointer"
            >
               {bubble.word}
            </motion.button>
          ))}
       </AnimatePresence>

       {!bubbles.length && score === 0 && (
         <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 opacity-40">
            <Ghost className="w-20 h-20 mb-4 animate-bounce" />
            <h3 className="text-xl font-bold">Ready to smash?</h3>
            <p className="text-sm">Wait for the stress words to float up and click them!</p>
         </div>
       )}
    </motion.div>
  );
}

/**
 * GAME 2: EMOJI MEMORY
 */
function EmojiMemory({ onExit }: { onExit: () => void }) {
  const emojis = ["🤩", "😊", "😌", "😐", "😢", "😰", "😫", "😡"];
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    const shuffle = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji }));
    setCards(shuffle);
  }, []);

  const handleClick = (id: number) => {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(id)) return;
    
    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].emoji === cards[second].emoji) {
        setMatched(prev => [...prev, first, second]);
        setFlipped([]);
        addXP(50);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  const isWin = matched.length === cards.length && cards.length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="glass-card bg-secondary/5 p-8 border-none rounded-3xl"
    >
       <div className="flex items-center justify-between mb-8">
          <Button variant="outline" size="sm" onClick={onExit} className="rounded-xl">Exit Mind Gym</Button>
          <div className="flex gap-4 font-black">
             <div className="px-4 py-2 bg-accent/20 text-accent rounded-xl border border-accent/20">Moves: {moves}</div>
             <div className="px-4 py-2 bg-primary/20 text-primary rounded-xl border border-primary/20">Matched: {matched.length/2}</div>
          </div>
       </div>

       <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
          {cards.map((card) => {
            const isShown = flipped.includes(card.id) || matched.includes(card.id);
            return (
              <motion.button
                key={card.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleClick(card.id)}
                className={cn(
                  "h-20 sm:h-24 rounded-2xl flex items-center justify-center text-3xl transition-all border-2",
                  isShown ? "bg-primary/20 border-primary shadow-lg" : "bg-secondary border-transparent hover:bg-secondary/80"
                )}
              >
                 {isShown ? card.emoji : "?"}
              </motion.button>
            );
          })}
       </div>

       {isWin && (
         <div className="mt-8 text-center space-y-4">
            <h3 className="text-2xl font-black text-primary flex items-center justify-center gap-2">
               <Trophy className="w-6 h-6" /> YOU WIN! ✨
            </h3>
            <p className="text-muted-foreground uppercase tracking-widest font-bold">Your focus is incredible today.</p>
            <Button onClick={onExit} className="bg-primary glow-indigo rounded-xl">Play Another Game</Button>
         </div>
       )}
    </motion.div>
  );
}
