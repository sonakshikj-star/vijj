"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Smile, TrendingUp, Award, Zap, ArrowRight, LayoutDashboard, Clock, MessageSquare, BookOpen, FileText, Camera, Home, Coffee, Dumbbell, Users, Music, Book, Plane, Heart, Trophy, Gamepad2 } from "lucide-react";
import { motion } from "framer-motion";
import { getMoodInsight, getPlacementProbability } from "@/lib/kaggle-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoodDNAWaveform } from "@/components/MoodDNAWaveform";
import { ChatWidget } from "@/components/ChatWidget";
import { cn } from "@/lib/utils";

// Mock Data for UI demonstration
const mockUser = { username: "StudentUser", xp: 450, level: 4, streak: 5 };
const mockMoodHistory = [
  { day: "Mon", score: 6 },
  { day: "Tue", score: 4 },
  { day: "Wed", score: 7 },
  { day: "Thu", score: 5 },
  { day: "Fri", score: 8 },
  { day: "Sat", score: 9 },
  { day: "Sun", score: 7 },
];

export default function Dashboard() {
  const [userName, setUserName] = useState("Student");
  const router = useRouter();
  
  useEffect(() => {
    const user = localStorage.getItem("mood_user");
    if (user) {
      setUserName(JSON.parse(user).username);
    }
  }, []);

  const handleMoodSelect = (mood: string) => {
    // Persist selection for the log page
    localStorage.setItem("prefilled_mood", mood);
    router.push("/mood/log");
  };

  const handleActivitySelect = (activity: string) => {
    localStorage.setItem("selected_activity", activity);
    // Could route to a specific activity or just show a message
    alert(`Targeting ${activity} activity! Let's get balanced.`);
  };

  const placementProb = getPlacementProbability(7, 85, 8.5);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userName} 👋</h1>
          <p className="text-muted-foreground mt-1">Your emotional wellness is looking stable this week.</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-secondary rounded-lg border border-border flex items-center gap-2">
            <Zap className="w-4 h-4 text-accent fill-accent" />
            <span className="font-bold">{mockUser.streak} Day Streak</span>
          </div>
          <div className="px-4 py-2 bg-primary/20 text-primary rounded-lg border border-primary/30 flex items-center gap-2 glow-indigo">
            <Award className="w-4 h-4" />
            <span className="font-bold">Lvl {mockUser.level}</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Placement Predictor (Feature 2) */}
        <Card className="md:col-span-1 glass-card border-accent/20 glow-cyan">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-accent">Placement Predictor</CardTitle>
            <TrendingUp className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="mt-4 flex flex-col items-center">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64" cy="64" r="58"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-secondary"
                  />
                  <circle
                    cx="64" cy="64" r="58"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={364}
                    strokeDashoffset={364 - (364 * placementProb) / 100}
                    className="text-accent transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black">{placementProb}%</span>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Ready</span>
                </div>
              </div>
              <p className="mt-6 text-sm text-center text-muted-foreground italic">
                 "{getMoodInsight(7)}"
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Mood Summary / Action (Feature 1 Placeholder) */}
        <div className="md:col-span-2 space-y-6">
          <Card className="glass-card border-none bg-gradient-to-br from-background to-primary/5 p-6 glow-indigo">
            <CardHeader className="p-0 mb-6 text-center">
              <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">How do you feel? 🤔</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { emoji: "🤩", label: "Amazing" },
                  { emoji: "😊", label: "Happy" },
                  { emoji: "😌", label: "Good" },
                  { emoji: "😐", label: "Okay" },
                  { emoji: "😢", label: "Sad" },
                  { emoji: "😰", label: "Anxious" },
                  { emoji: "😫", label: "Stressed" },
                  { emoji: "😡", label: "Angry" },
                ].map((mood) => (
                  <button 
                    key={mood.label} 
                    onClick={() => handleMoodSelect(mood.label)}
                    className="glass-card flex flex-col items-center justify-center p-4 hover:bg-secondary transition-all hover:-translate-y-1 gap-2 rounded-xl group border-border border"
                  >
                    <span className="text-4xl group-hover:scale-110 transition-transform filter drop-shadow-md">{mood.emoji}</span>
                    <span className="text-xs font-bold text-muted-foreground">{mood.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-none bg-gradient-to-br from-background to-primary/5 p-6 glow-indigo mt-6">
            <CardHeader className="p-0 mb-6 text-center">
              <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">What do you feel like doing? 🎯</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { icon: <Home className="w-6 h-6" />, label: "Rest" },
                  { icon: <Coffee className="w-6 h-6" />, label: "Work" },
                  { icon: <Dumbbell className="w-6 h-6" />, label: "Exercise", active: true },
                  { icon: <Users className="w-6 h-6" />, label: "Socialize" },
                  { icon: <Music className="w-6 h-6" />, label: "Listen to Music" },
                  { icon: <Book className="w-6 h-6" />, label: "Read" },
                  { icon: <Plane className="w-6 h-6" />, label: "Travel" },
                ].map((activity) => (
                  <button 
                    key={activity.label} 
                    onClick={() => handleActivitySelect(activity.label)}
                    className={cn("glass-card flex flex-col items-center justify-center p-4 hover:-translate-y-1 transition-all gap-3 rounded-xl group border", activity.active ? "bg-primary/20 border-primary" : "hover:bg-secondary border-border")}
                  >
                    <div className={cn("text-muted-foreground group-hover:text-foreground transition-colors", activity.active && "text-primary")}>{activity.icon}</div>
                    <span className="text-xs font-bold">{activity.label}</span>
                  </button>
                ))}
              </div>

              <div className="pt-4 flex flex-col items-center">
                <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2 mb-6">Missing someone? 💭</CardTitle>
                <div className="flex gap-4">
                  <button className="glass-card flex flex-col items-center justify-center p-6 hover:bg-secondary hover:-translate-y-1 transition-all gap-3 rounded-xl border border-border w-32 border-b-4 border-b-destructive">
                    <Heart className="w-8 h-8 text-destructive" />
                    <span className="text-sm font-bold">Yes 💝</span>
                  </button>
                  <button className="glass-card flex flex-col items-center justify-center p-6 hover:bg-secondary hover:-translate-y-1 transition-all gap-3 rounded-xl border border-border w-32 border-b-4 border-b-green-500">
                    <Smile className="w-8 h-8 text-green-500" />
                    <span className="text-sm font-bold">No 😌</span>
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions & Gamification */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <ActionCard href="/mood/log" title="Log Mood" label="How are you?" icon={<Smile className="w-6 h-6" />} color="bg-primary" />
          <ActionCard href="/mood/capsule" title="Time Capsule" label="Message Future" icon={<Clock className="w-6 h-6" />} color="bg-indigo-600" />
          <ActionCard href="/chatbot" title="AI Chat" label="Need to talk?" icon={<MessageSquare className="w-6 h-6" />} color="bg-accent" />
          <ActionCard href="/notes" title="Wellness Quest" label="Level up your mind" icon={<Trophy className="w-6 h-6" />} color="bg-indigo-500" />
          <ActionCard href="/reports" title="Mind Gym" label="Play & Unwind" icon={<Gamepad2 className="w-6 h-6" />} color="bg-slate-700" />
          <ActionCard href="https://www.snapchat.com/lens/44caeb70698640a69624b40d8672325d?share_id=FIEJ6QcmXww&locale=en-US" target="_blank" title="AR Lens" label="Try on Snapchat" icon={<Camera className="w-6 h-6" />} color="bg-yellow-500" />
        </div>

        <Card className="glass-card flex flex-col justify-between">
           <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Progress to Master</CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground uppercase tracking-widest">XP: 450/1000</span>
                  <span className="text-primary font-bold">45%</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full glow-indigo w-[45%]" />
                </div>
              </div>
              <Button variant="outline" className="w-full group" size="sm">
                View Badges
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
           </CardContent>
        </Card>
      </div>

      <ChatWidget />
    </div>
  );
}

function ActionCard({ href, title, label, icon, color, target }: any) {
  return (
    <motion.a
      href={href}
      target={target}
      whileHover={{ y: -4 }}
      className="p-4 glass-card border-none bg-secondary/50 flex flex-col gap-4 group cursor-pointer"
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white glow shadow-lg transition-transform group-hover:scale-110", color)}>
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-sm">{title}</h3>
        <p className="text-xs text-muted-foreground line-clamp-1">{label}</p>
      </div>
    </motion.a>
  );
}
