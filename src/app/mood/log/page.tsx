"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Smile, Frown, Meh, Save, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeSentiment } from "@/lib/huggingface";
import { suggestExercises, completeSentence } from "@/lib/groq";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea, Label } from "@/components/ui/forms";
import { cn } from "@/lib/utils";
import { useRef, useEffect } from "react";

const moodEmojis = [
  { score: 1, emoji: "😢", label: "Very Sad" },
  { score: 2, emoji: "😟", label: "Sad" },
  { score: 3, emoji: "😕", label: "Down" },
  { score: 4, emoji: "😐", label: "Neutral" },
  { score: 5, emoji: "🙂", label: "Okay" },
  { score: 6, emoji: "😊", label: "Good" },
  { score: 7, emoji: "😄", label: "Happy" },
  { score: 8, emoji: "🤩", label: "Excited" },
  { score: 9, emoji: "🥳", label: "Amazing" },
  { score: 10, emoji: "😇", label: "Zen" },
];

const moodLabels = ["Happy", "Sad", "Anxious", "Calm", "Excited", "Stressed", "Neutral", "Frustrated"];

export default function LogMoodPage() {
  const [score, setScore] = useState(5);
  const [label, setLabel] = useState("Neutral");
  const [journal, setJournal] = useState("");
  const [loading, setLoading] = useState(false);
  const [showExercises, setShowExercises] = useState(false);
  const [exercises, setExercises] = useState<any[]>([]);
  const [ghostText, setGhostText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeout = useRef<any>(null);
  const router = useRouter();

  // Handle Dashboard Pre-fills
  useEffect(() => {
    const prefilledMood = localStorage.getItem("prefilled_mood");
    if (prefilledMood) {
      handleLabelClick(prefilledMood);
      localStorage.removeItem("prefilled_mood"); // Clear it so it doesn't persist forever
    }
  }, []);

  const handleLabelClick = (l: string) => {
    setLabel(l);
    const scoreMap: Record<string, number> = {
      "Happy": 7, "Sad": 2, "Anxious": 3, "Calm": 6, 
      "Excited": 8, "Stressed": 3, "Neutral": 5, "Frustrated": 4
    };
    if (scoreMap[l]) setScore(scoreMap[l]);
  };

  const handleScoreChange = (s: number) => {
    setScore(s);
    const labelMap: Record<number, string> = {
      1: "Sad", 2: "Sad", 3: "Anxious", 4: "Frustrated", 
      5: "Neutral", 6: "Calm", 7: "Happy", 8: "Excited", 
      9: "Excited", 10: "Happy" // Default maps for missing labels
    };
    if (labelMap[s]) setLabel(labelMap[s]);
  };

  const handleJournalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setJournal(val);
    setGhostText("");
    
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    
    if (val.length > 10 && val.endsWith(" ")) {
      typingTimeout.current = setTimeout(async () => {
        setIsTyping(true);
        const completion = await completeSentence(val);
        setGhostText(completion);
        setIsTyping(false);
      }, 1500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && ghostText) {
      e.preventDefault();
      setJournal(prev => prev + ghostText);
      setGhostText("");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let sentiment = "NEUTRAL";
      if (journal.trim()) {
        const sentimentResult = await analyzeSentiment(journal);
        sentiment = sentimentResult[0]?.label || "NEUTRAL";
      }

      // Generate exercises via Groq
      const exerciseResult = await suggestExercises(score, label, sentiment);
      setExercises(exerciseResult.exercises || []);
      setShowExercises(true);

      const userStr = localStorage.getItem("mood_user");
      let userId = null;
      if (userStr) {
        userId = JSON.parse(userStr).id;
      }

      const newEntry = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        score,
        label,
        journal_entry: journal.trim() || null,
        ai_sentiment: sentiment
      };
      
      const existing = JSON.parse(localStorage.getItem('mood_logs') || '[]');
      localStorage.setItem('mood_logs', JSON.stringify([...existing, newEntry]));

      console.log("Successfully securely saved mood locally:", { score, label });
      
      router.push("/mood/history");
      
    } catch (error) {
      console.error("Error saving mood:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">How are you feeling?</h1>
        <p className="text-muted-foreground">Log your daily mood to get AI-powered insights and exercises.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="glass-card glow-indigo transition-all duration-500">
          <CardContent className="pt-6 space-y-8">
            {/* Score Selector */}
            <div className="space-y-4">
              <Label className="text-lg">Mood Score: {score}</Label>
              <div className="flex justify-between items-center bg-secondary/50 p-4 rounded-2xl border border-border">
                {moodEmojis.slice(0, 5).map((m) => (
                  <button
                    key={m.score}
                    type="button"
                    onClick={() => handleScoreChange(m.score)}
                    className={cn(
                      "text-3xl transition-transform hover:scale-125",
                      score === m.score ? "scale-150 drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]" : "opacity-40 grayscale"
                    )}
                  >
                    {m.emoji}
                  </button>
                ))}
                 <div className="w-px h-8 bg-border overflow-hidden mx-2" />
                 {moodEmojis.slice(5).map((m) => (
                  <button
                    key={m.score}
                    type="button"
                    onClick={() => handleScoreChange(m.score)}
                    className={cn(
                      "text-3xl transition-transform hover:scale-125",
                      score === m.score ? "scale-150 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" : "opacity-40 grayscale"
                    )}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
              <input 
                type="range" min="1" max="10" step="1" 
                value={score} 
                onChange={(e) => handleScoreChange(parseInt(e.target.value))}
                className="w-full transition-all accent-primary"
              />
            </div>

            {/* Label Dropdown */}
            <div className="space-y-2">
              <Label className="text-lg">Mood Label</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {moodLabels.map((l) => (
                  <Button
                    key={l}
                    type="button"
                    variant={label === l ? "default" : "outline"}
                    className={cn(
                      "rounded-xl h-10 transition-all",
                      label === l ? "glow-indigo" : "hover:bg-primary/10"
                    )}
                    onClick={() => handleLabelClick(l)}
                  >
                    {l}
                  </Button>
                ))}
              </div>
            </div>

            {/* Journal Textarea */}
            <div className="space-y-2">
              <Label className="text-lg flex justify-between">
                <span>Journal Entry</span>
                <span className="text-xs text-muted-foreground italic font-normal">
                  {isTyping ? "AI is thinking..." : "(AI will analyze your text)"}
                </span>
              </Label>
              <div className="relative group">
                <Textarea
                  placeholder="What's on your mind?..."
                  className="min-h-[150px] text-lg bg-secondary/30 border-border focus:border-primary transition-all rounded-xl relative z-10"
                  value={journal}
                  onChange={handleJournalChange}
                  onKeyDown={handleKeyDown}
                />
                {ghostText && (
                   <div className="absolute top-0 left-0 p-3 pt-4 text-lg text-muted-foreground/30 pointer-events-none z-0 whitespace-pre-wrap">
                      <span className="invisible">{journal}</span>
                      {ghostText}
                      <span className="ml-2 bg-secondary text-[10px] text-accent px-1.5 py-0.5 rounded font-bold border border-accent/20">TAB</span>
                   </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Button 
          type="submit" 
          disabled={loading}
          className="w-full h-14 text-lg font-extrabold rounded-2xl glow-indigo group"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
          ) : (
            <>
              Save Mood Entry
              <Save className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
            </>
          )}
        </Button>
      </form>

      {/* Exercise Suggestions Modal / Section (Feature 8) */}
      <AnimatePresence>
        {showExercises && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
          >
            <Card className="max-w-xl w-full glass-card glow-cyan relative overflow-hidden border-accent/30">
              <div className="absolute top-0 right-0 p-4">
                 <Button variant="ghost" size="icon" onClick={() => setShowExercises(false)}>✕</Button>
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-accent">
                  <Sparkles className="w-5 h-5" />
                  AI Holistic Boost
                </CardTitle>
                <CardDescription>Based on your mood, we recommend these activities to help you stay balanced.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {exercises.map((ex, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 bg-secondary/50 rounded-xl border border-accent/20 flex flex-col items-center text-center gap-2"
                    >
                      <span className="text-3xl">{ex.emoji}</span>
                      <h4 className="font-bold text-sm leading-tight text-accent">{ex.name}</h4>
                      <span className="text-[10px] bg-accent/20 text-accent px-2 py-0.5 rounded-full font-bold uppercase">{ex.duration}</span>
                      <p className="text-[10px] text-muted-foreground line-clamp-3">{ex.description}</p>
                    </motion.div>
                  ))}
                </div>
                <Button 
                  onClick={() => router.push("/dashboard")}
                  className="w-full h-12 rounded-xl mt-4 bg-accent text-accent-foreground hover:opacity-90 glow-cyan"
                >
                  Done, let's go!
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
