"use client";

import { useState, useEffect } from "react";
import { Mail, Clock, Lock, Unlock, Send, Sparkles, ChevronRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea, Label } from "@/components/ui/forms";
import { cn } from "@/lib/utils";
import { saveCapsuleAction } from "./actions";

export default function TimeCapsulePage() {
  const [message, setMessage] = useState("");
  const [unlockDate, setUnlockDate] = useState("");
  const [mood, setMood] = useState("Neutral");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [capsules, setCapsules] = useState<any[]>([]);
  const [selectedCapsule, setSelectedCapsule] = useState<any>(null);

  // 1. Initial Load: BACKEND GET equivalent
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("time_capsules") || "[]");
    setCapsules(saved);
  }, []);

  // 2. Handle Submission: BACKEND POST equivalent
  const handleSend = async () => {
    if (!message || !unlockDate) return;
    
    setIsSending(true);
    try {
      // Calling the Node.js Server Action
      const result = await saveCapsuleAction({ message, unlockDate, mood });
      
      if (result.success) {
        // Persist locally for the hackathon demo
        const updatedCapsules = [...capsules, result.data];
        localStorage.setItem("time_capsules", JSON.stringify(updatedCapsules));
        
        // Refresh UI immediately
        setCapsules(updatedCapsules);
        setSent(true);
        setMessage("");
        setUnlockDate("");

        // Reset the "Sent" state after 3 seconds
        setTimeout(() => setSent(false), 3000);
      }
    } catch (error) {
       console.error("Capsule Error:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
             <Clock className="w-8 h-8 text-accent" />
             Mood Time Capsule
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">Send a message to your future self when they need it most.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Creation Form */}
        <Card className="lg:col-span-3 glass-card border-none bg-gradient-to-tr from-background to-accent/5 p-8 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Mail className="w-32 h-32 rotate-12" />
           </div>
           
           <CardHeader className="p-0 mb-6">
              <CardTitle>Write your letter</CardTitle>
              <CardDescription>What would you like to say to your future self?</CardDescription>
           </CardHeader>
           
           <CardContent className="p-0 space-y-6">
              <div className="space-y-4">
                 <Label>Your Message</Label>
                 <Textarea 
                   placeholder="Dearest self, by the time you read this..." 
                   className="min-h-[200px] bg-secondary/30 text-lg border-border focus:border-accent transition-all rounded-2xl"
                   value={message}
                   onChange={(e) => setMessage(e.target.value)}
                 />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <Label className="flex items-center gap-2">
                       <Clock className="w-4 h-4 text-accent" />
                       Unlock Date
                    </Label>
                    <input 
                      type="date" 
                      className="w-full h-12 bg-secondary/30 border border-border rounded-xl px-4 focus:ring-2 ring-accent/50 outline-none"
                      value={unlockDate}
                      onChange={(e) => setUnlockDate(e.target.value)}
                    />
                 </div>
                 <div className="space-y-4">
                    <Label>Current Sentiment</Label>
                    <select 
                       className="w-full h-12 bg-secondary/30 border border-border rounded-xl px-4 focus:ring-2 ring-accent/50 outline-none"
                       value={mood}
                       onChange={(e) => setMood(e.target.value)}
                    >
                       {["Excited", "Hopeful", "Neutral", "Anxious", "Stressed", "Focused"].map(m => (
                         <option key={m} value={m}>{m}</option>
                       ))}
                    </select>
                 </div>
              </div>

              <Button 
                onClick={handleSend}
                disabled={isSending || sent}
                className="w-full h-14 bg-accent text-accent-foreground font-black text-lg gap-2 glow-cyan hover:scale-[1.02] transition-transform"
              >
                 {isSending ? (
                   <>
                     <Loader2 className="w-5 h-5 animate-spin" />
                     Sealing the Capsule...
                   </>
                 ) : sent ? "Capsule Sent! ✨" : "Seal & Send to Future"}
                 {!isSending && !sent && <Send className="w-5 h-5" />}
              </Button>
           </CardContent>
        </Card>

        {/* Pending Capsules List */}
        <div className="lg:col-span-2 space-y-6">
           <Card className="glass-card border-none bg-secondary/20 p-6">
              <CardHeader className="p-0 mb-4">
                 <CardTitle className="text-sm font-black uppercase tracking-widest text-primary">Pending Capsules</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-4">
                 <AnimatePresence mode="popLayout">
                    {capsules.length === 0 ? (
                       <div className="text-center py-8 opacity-20"> No capsules found.</div>
                    ) : (
                       capsules.slice().reverse().map((cap) => {
                         const isLocked = new Date(cap.unlockDate) > new Date();
                         return (
                           <motion.div 
                             key={cap.id} 
                             layout
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             exit={{ opacity: 0, scale: 0.95 }}
                             className={cn(
                               "p-4 bg-background/50 rounded-2xl border border-border flex items-center justify-between group transition-all",
                               isLocked ? "opacity-80 cursor-not-allowed" : "cursor-pointer hover:border-accent/40 hover:bg-accent/5 glow-cyan"
                             )}
                             onClick={() => !isLocked && setSelectedCapsule(cap)}
                           >
                              <div className="flex items-center gap-3">
                                 <div className={cn(
                                   "w-10 h-10 rounded-xl flex items-center justify-center",
                                   isLocked ? "bg-secondary text-muted-foreground" : "bg-accent/20 text-accent"
                                 )}>
                                    {isLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                                 </div>
                                 <div className="overflow-hidden">
                                    <p className="text-sm font-bold truncate">{cap.mood} Letter</p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Unlocks {cap.unlockDate}</p>
                                 </div>
                              </div>
                              <Button variant="ghost" size="icon" disabled={isLocked} className="group-hover:text-accent pointer-events-none">
                                 <ChevronRight className="w-5 h-5" />
                              </Button>
                           </motion.div>
                         );
                       })
                    )}
                 </AnimatePresence>
                 
                 <div className="pt-4 p-4 rounded-2xl border border-dashed border-border flex flex-col items-center gap-2 text-center mt-2">
                    <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                       Your future self will receive an AI-powered digest of these messages when your mood trends indicate you need a boost.
                    </p>
                 </div>
              </CardContent>
           </Card>
        </div>

      </div>

      {/* Letter Viewing Modal */}
      <AnimatePresence>
        {selectedCapsule && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/90 backdrop-blur-md"
            onClick={() => setSelectedCapsule(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, rotateX: 20 }}
              animate={{ scale: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.9, y: 20, rotateX: 20 }}
              className="max-w-lg w-full glass-card glow-cyan p-12 relative bg-secondary/30 border-accent/20 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
               <div className="absolute top-4 right-4">
                  <Button variant="ghost" size="icon" onClick={() => setSelectedCapsule(null)}>✕</Button>
               </div>
               
               <div className="space-y-8">
                  <div className="flex items-center gap-4 border-b border-accent/20 pb-4">
                     <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center text-accent">
                        <Unlock className="w-6 h-6" />
                     </div>
                     <div>
                        <h2 className="text-xl font-black tracking-tight">{selectedCapsule.mood} Reflection</h2>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest">Sealed on {new Date(selectedCapsule.created_at).toLocaleDateString()}</p>
                     </div>
                  </div>

                  <div className="bg-background/20 p-6 rounded-2xl border border-border/50 min-h-[200px] relative">
                     <div className="absolute -top-3 -left-3">
                        <Mail className="w-8 h-8 text-accent/40" />
                     </div>
                     <p className="text-lg leading-relaxed italic text-foreground/90 whitespace-pre-wrap">
                        "{selectedCapsule.message}"
                     </p>
                  </div>

                  <div className="flex flex-col items-center gap-4 pt-4">
                     <div className="w-full h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
                     <p className="text-xs text-center text-muted-foreground italic">
                        "Your feelings were valid then, and your growth is visible now."
                     </p>
                     <Button 
                       onClick={() => setSelectedCapsule(null)}
                       className="w-full bg-accent text-accent-foreground font-bold rounded-xl glow-cyan"
                     >
                        Close Reflection
                     </Button>
                  </div>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
