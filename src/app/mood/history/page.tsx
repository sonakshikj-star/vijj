"use client";

import { useState, useEffect } from "react";
import { History, TrendingUp, Calendar, Filter, Trash2, ArrowUpRight, ArrowDownRight, Minus, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export default function HistoryPage() {
  const [filter, setFilter] = useState("7 Days");
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [filter]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const rawData = JSON.parse(localStorage.getItem('mood_logs') || '[]');
      
      const defaultData = rawData.length ? rawData : [
        { id: '1', created_at: new Date(Date.now() - 86400000 * 3).toISOString(), score: 4, label: "Anxious", journal_entry: "Worried about the math test.", ai_sentiment: "NEGATIVE" },
        { id: '2', created_at: new Date(Date.now() - 86400000 * 2).toISOString(), score: 5, label: "Neutral", journal_entry: "Average day.", ai_sentiment: "NEUTRAL" },
        { id: '3', created_at: new Date(Date.now() - 86400000 * 1).toISOString(), score: 7, label: "Happy", journal_entry: "Met friends for coffee.", ai_sentiment: "POSITIVE" }
      ];

      const formatted = defaultData.map((entry: any) => ({
        id: entry.id,
        date: new Date(entry.created_at).toISOString().split('T')[0],
        timestamp: new Date(entry.created_at).getTime(),
        score: entry.score,
        label: entry.label,
        journal: entry.journal_entry || "No journal provided.",
        sentiment: entry.ai_sentiment
      }));

      setHistory(formatted);
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id: string) => {
    setLoading(true);
    const existing = JSON.parse(localStorage.getItem('mood_logs') || '[]');
    const filtered = existing.filter((e: any) => e.id !== id);
    localStorage.setItem('mood_logs', JSON.stringify(filtered));
    fetchHistory();
  };

  const avgScore = history.length ? (history.reduce((a, b) => a + b.score, 0) / history.length) : 5;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
             <History className="w-8 h-8 text-primary" />
             Emotional Journey
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">Visualizing your emotional trends and entry history.</p>
        </div>
        <div className="flex gap-2 bg-secondary/30 p-1.5 rounded-2xl border border-border">
           {["7 Days", "30 Days", "Semester"].map((f) => (
             <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-sm font-bold transition-all",
                filter === f ? "bg-background text-primary shadow-sm glow-indigo" : "text-muted-foreground hover:text-foreground"
              )}
             >
               {f}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Chart (Recharts) */}
        <Card className="lg:col-span-2 glass-card border-none bg-gradient-to-tr from-background to-primary/5 p-6 overflow-hidden glow-indigo">
          <CardHeader className="p-0 mb-6 flex flex-row items-center justify-between">
             <div>
               <CardTitle>Mood Velocity</CardTitle>
               <CardDescription>Track your emotional fluctuations this week</CardDescription>
             </div>
             <div className="flex items-center gap-2 text-accent font-bold text-sm">
                <TrendingUp className="w-4 h-4" />
                Live Cloud Sync
             </div>
          </CardHeader>
          <CardContent className="h-[300px] min-h-[300px] p-0 relative">
             {loading && (
               <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-xl">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
               </div>
             )}
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(val) => val.split("-")[2] || val}
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    domain={[0, 10]} 
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                    itemStyle={{ color: "#6366f1", fontWeight: "bold" }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#6366f1" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorScore)" 
                    animationDuration={1500}
                  />
                </AreaChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Heatmap Section */}
        <Card className="lg:col-span-1 glass-card border-none bg-secondary/20 p-6 flex flex-col justify-between">
           <CardHeader className="p-0">
              <CardTitle className="text-sm font-black uppercase tracking-[0.2em] text-accent">Intensity Heatmap</CardTitle>
              <CardDescription>Your emotional consistency mapping</CardDescription>
           </CardHeader>
           <CardContent className="p-0 py-6">
              <div className="grid grid-cols-7 gap-1.5 h-full">
                 {/* For dynamic alignment, we just map recent history into blocks, padded randomly or with generic blocks for visuals if blank */}
                 {Array.from({ length: 28 }).map((_, i) => {
                   const hEntry = history[history.length - 28 + i];
                   const intensity = hEntry ? hEntry.score : (Math.random() > 0.5 ? Math.random() * 5 : 0);
                   return (
                     <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.01 }}
                      className={cn(
                        "aspect-square rounded-[2px] cursor-pointer hover:ring-2 ring-primary transition-all",
                        intensity > 8 ? "bg-accent shadow-[0_0_8px_rgba(34,211,238,0.5)]" : 
                        intensity > 6 ? "bg-primary" : 
                        intensity > 4 ? "bg-primary/50" : 
                        intensity > 2 ? "bg-primary/20" : "bg-secondary"
                      )}
                      title={hEntry ? `Actual: Score ${intensity}` : "No Data Yet"}
                     />
                   );
                 })}
              </div>
           </CardContent>
           <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
              <span>Low</span>
              <div className="flex gap-1">
                 <div className="w-2 h-2 bg-secondary rounded-[1px]" />
                 <div className="w-2 h-2 bg-primary/20 rounded-[1px]" />
                 <div className="w-2 h-2 bg-primary/50 rounded-[1px]" />
                 <div className="w-2 h-2 bg-primary rounded-[1px]" />
                 <div className="w-2 h-2 bg-accent rounded-[1px]" />
              </div>
              <span>High</span>
           </div>
        </Card>

      </div>

      {/* Entry List */}
      <div className="space-y-4 relative min-h-[200px]">
         <h2 className="text-xl font-bold flex items-center gap-2 px-1">
            <Calendar className="w-5 h-5 text-primary" />
            Live Cloud Database
         </h2>
         <div className="space-y-3">
            {loading && !history.length && (
               <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            )}
            {!loading && history.length === 0 && (
               <div className="p-8 text-center text-muted-foreground glass-card rounded-xl">No logs found! Start writing journals in the Mood tab.</div>
            )}
            
            {/* Show reversed array so newest is at the top */}
            {history.slice().reverse().map((entry, i) => (
               <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-5 glass-card bg-secondary/40 border-border group hover:border-primary/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
               >
                  <div className="flex items-center gap-4">
                     <div className={cn(
                       "w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg",
                       entry.score > 7 ? "bg-accent text-accent-foreground glow-cyan" : 
                       entry.score > 4 ? "bg-primary text-primary-foreground glow-indigo" : "bg-destructive text-destructive-foreground shadow-destructive/20"
                     )}>
                        {entry.score}
                     </div>
                     <div>
                        <div className="flex items-center gap-2">
                           <span className="font-bold text-lg">{entry.label}</span>
                           <span className="text-[10px] text-muted-foreground uppercase tracking-widest bg-background/50 px-2 py-0.5 rounded-full border border-border">
                              {new Date(entry.timestamp).toLocaleString()}
                           </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1 italic max-w-md">"{entry.journal}"</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="flex flex-col items-end">
                         <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest">
                            {entry.score > avgScore ? <ArrowUpRight className="w-3 h-3 text-accent" /> : entry.score < avgScore ? <ArrowDownRight className="w-3 h-3 text-destructive" /> : <Minus className="w-3 h-3 text-muted-foreground" />}
                            <span className={entry.score > avgScore ? "text-accent" : "text-muted-foreground"}>Variance</span>
                         </div>
                         <span className="text-xs font-bold">{entry.score > avgScore ? "+" : ""}{(entry.score - avgScore).toFixed(1)} vs Avg</span>
                     </div>
                     <Button 
                       disabled={loading}
                       onClick={() => deleteEntry(entry.id)}
                       variant="ghost" 
                       size="icon" 
                       className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl drop-shadow-md"
                     >
                        <Trash2 className="w-4 h-4" />
                     </Button>
                  </div>
               </motion.div>
            ))}
         </div>
      </div>
    </div>
  );
}
