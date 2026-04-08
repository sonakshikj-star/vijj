"use client";

import { useState, useEffect } from "react";
import { Award, Zap, CheckCircle2, Trophy, Star, Crown, Flame, Target, Sparkles, BookOpen, Clock, MessageSquare, Smile, ShieldCheck, Gamepad2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getUserStats, addXP, INITIAL_QUESTS, Quest, UserStats } from "@/lib/gamification";

export default function WellnessQuestPage() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [activeTab, setActiveTab] = useState<"quests" | "badges" | "leaderboard">("quests");

  useEffect(() => {
    setStats(getUserStats());
    
    // Load quests from storage or use defaults
    const savedQuests = localStorage.getItem("active_quests");
    if (savedQuests) {
      setQuests(JSON.parse(savedQuests));
    } else {
      setQuests(INITIAL_QUESTS);
    }
  }, []);

  const completeQuest = (id: string, xp: number) => {
    if (!stats) return;
    
    // Update Quests
    const updatedQuests = quests.map(q => q.id === id ? { ...q, completed: true } : q);
    setQuests(updatedQuests);
    localStorage.setItem("active_quests", JSON.stringify(updatedQuests));

    // Add XP
    const newStats = addXP(xp);
    setStats(newStats);
  };

  const getIcon = (name: string) => {
    switch (name) {
      case "Smile": return <Smile className="w-5 h-5" />;
      case "MessageSquare": return <MessageSquare className="w-5 h-5" />;
      case "BookOpen": return <BookOpen className="w-5 h-5" />;
      case "Clock": return <Clock className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  if (!stats) return null;

  const progress = (stats.xp % 1000) / 10;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header / Level Card */}
      <Card className="glass-card border-none bg-gradient-to-br from-primary/20 via-background to-accent/10 p-8 overflow-hidden relative group">
         <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <Trophy className="w-48 h-48 -rotate-12 text-primary" />
         </div>

         <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
            <div className="w-32 h-32 rounded-3xl bg-primary flex flex-col items-center justify-center glow-indigo shadow-2xl border-4 border-white/10">
               <span className="text-sm font-black uppercase text-white/60">Level</span>
               <span className="text-5xl font-black text-white">{stats.level}</span>
            </div>
            
            <div className="flex-1 space-y-4">
               <div>
                  <h1 className="text-3xl font-black tracking-tight text-foreground">Wellness Quest</h1>
                  <p className="text-muted-foreground font-medium">Keep growing your mind. You're {1000 - (stats.xp % 1000)} XP away from Level {stats.level + 1}!</p>
               </div>
               
               <div className="space-y-2">
                  <div className="flex justify-between text-xs font-black uppercase tracking-widest">
                     <span className="text-primary">{stats.xp} Total XP</span>
                     <span className="text-muted-foreground">{Math.floor(progress)}% to Level up</span>
                  </div>
                  <div className="w-full h-4 bg-secondary/50 rounded-full border border-border overflow-hidden p-0.5">
                     <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full glow-indigo"
                     />
                  </div>
               </div>
            </div>
         </div>
      </Card>

      {/* Tabs */}
      <div className="flex bg-secondary/30 p-1.5 rounded-2xl border border-border max-w-sm mx-auto md:mx-0">
         <TabButton active={activeTab === "quests"} onClick={() => setActiveTab("quests")} label="Daily Quests" />
         <TabButton active={activeTab === "badges"} onClick={() => setActiveTab("badges")} label="Badges" />
         <TabButton active={activeTab === "leaderboard"} onClick={() => setActiveTab("leaderboard")} label="Hall of Fame" />
      </div>

      <AnimatePresence mode="wait">
         {activeTab === "quests" && (
            <motion.div 
               key="quests" 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
               {quests.map((quest) => (
                  <Card key={quest.id} className={cn(
                    "glass-card border-none transition-all group overflow-hidden",
                    quest.completed ? "bg-secondary/20 opacity-60" : "bg-secondary/40 hover:bg-secondary/60 cursor-pointer"
                  )}>
                     <CardContent className="p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <div className={cn(
                             "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                             quest.completed ? "bg-green-500/20 text-green-500" : "bg-primary/20 text-primary group-hover:glow-indigo"
                           )}>
                              {quest.completed ? <CheckCircle2 className="w-6 h-6" /> : getIcon(quest.icon)}
                           </div>
                           <div>
                              <p className="font-bold text-sm tracking-tight">{quest.title}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                 <Zap className="w-3 h-3 text-accent fill-accent" />
                                 <span className="text-[10px] font-black text-accent uppercase">{quest.xp} XP</span>
                              </div>
                           </div>
                        </div>
                        <Button 
                          size="sm" 
                          disabled={quest.completed} 
                          onClick={() => completeQuest(quest.id, quest.xp)}
                          className={cn(
                            "rounded-lg font-black text-[10px] uppercase",
                            quest.completed ? "bg-secondary" : "bg-primary glow-indigo"
                          )}
                        >
                           {quest.completed ? "Done" : "Claim"}
                        </Button>
                     </CardContent>
                  </Card>
               ))}
               
               <div className="md:col-span-2 p-4 bg-accent/5 rounded-2xl border border-dashed border-accent/20 flex items-center justify-center gap-3">
                  <Sparkles className="w-5 h-5 text-accent animate-pulse" />
                  <p className="text-xs font-medium text-accent">New quests will refresh in 14 hours.</p>
               </div>
            </motion.div>
         )}

         {activeTab === "badges" && (
            <motion.div 
               key="badges"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="grid grid-cols-2 sm:grid-cols-4 gap-6"
            >
               <BadgeCard title="Consistency King" desc="Log 7 days in a row" unlocked />
               <BadgeCard title="Mindfulness Master" desc="Listen to 5 wellness sounds" locked />
               <BadgeCard title="Early Bird" desc="Log mood before 7 AM" unlocked />
               <BadgeCard title="AI Whisperer" desc="Complete 50 AI chats" locked />
               <BadgeCard title="Future-Pro" desc="Seal 10 Time Capsules" locked />
               <BadgeCard title="Deep Diver" desc="Long journal entries x5" unlocked />
               <BadgeCard title="Stress Shredder" desc="Complete 10 anti-stress exercises" locked />
               <BadgeCard title="Happy Wanderer" desc="Score above 8 for 3 days" unlocked />
            </motion.div>
         )}

         {activeTab === "leaderboard" && (
            <motion.div 
               key="leaderboard"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               className="space-y-4"
            >
               <LeaderRow rank={1} name="Aries" xp={12450} isUser={false} />
               <LeaderRow rank={2} name="Sarah_Mind" xp={11200} isUser={false} />
               <LeaderRow rank={3} name="ZenMaster" xp={9800} isUser={false} />
               <LeaderRow rank={4} name={localStorage.getItem("mood_user") ? JSON.parse(localStorage.getItem("mood_user")!).username : "You"} xp={stats.xp} isUser={true} />
               <LeaderRow rank={5} name="StudyBuddy" xp={4200} isUser={false} />
            </motion.div>
         )}
      </AnimatePresence>

    </div>
  );
}

function TabButton({ label, active, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
        active ? "bg-primary text-white glow-indigo" : "text-muted-foreground hover:bg-secondary/50"
      )}
    >
      {label}
    </button>
  );
}

function BadgeCard({ title, desc, unlocked, locked }: any) {
  return (
    <div className={cn(
      "p-6 rounded-3xl border flex flex-col items-center text-center gap-3 transition-all",
      unlocked ? "bg-accent/10 border-accent/20 glow-cyan" : "bg-secondary/20 border-border opacity-40 grayscale"
    )}>
       <div className={cn(
         "w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg",
         unlocked ? "bg-accent text-white" : "bg-muted text-muted-foreground"
       )}>
          <Crown className="w-8 h-8" />
       </div>
       <div>
          <h4 className="font-bold text-sm tracking-tight">{title}</h4>
          <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{desc}</p>
       </div>
    </div>
  );
}

function LeaderRow({ rank, name, xp, isUser }: any) {
   return (
      <div className={cn(
        "p-4 rounded-2xl flex items-center justify-between border transition-all",
        isUser ? "bg-primary/20 border-primary glow-indigo" : "bg-secondary/30 border-border"
      )}>
         <div className="flex items-center gap-4">
            <span className={cn(
              "text-lg font-black w-8 text-center",
              rank <= 3 ? "text-accent" : "text-muted-foreground"
            )}>{rank}</span>
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-black text-xs uppercase">
               {name[0]}
            </div>
            <div>
               <p className="font-bold text-sm">{name} {isUser && "(You)"}</p>
               <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{Math.floor(xp/80)} Challenges Won</span>
            </div>
         </div>
         <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-accent fill-accent" />
            <span className="font-black text-sm">{xp}</span>
         </div>
      </div>
   );
}
