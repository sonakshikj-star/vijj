"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Flame, Laugh, Loader2, BrainCircuit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { chat } from "@/lib/groq";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/forms";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I'm your AI wellness companion. How are you feeling today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"normal" | "hype" | "roast">("normal");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      let systemPrompt = "You are a compassionate AI wellness companion for students.";
      if (mode === "hype") {
        systemPrompt = "You are a high-energy motivational coach. Be intense, use caps, emojis, sports analogies. Make the student feel unstoppable!";
      } else if (mode === "roast") {
        systemPrompt = "Gently roast the student's message in a funny, kind way. Keep it light, use humor, and end with a small piece of encouragement.";
      }

      const response = await chat([
        { role: "system", content: systemPrompt },
        ...messages,
        userMsg
      ]);

      setMessages((prev) => [...prev, { role: "assistant", content: response || "I'm having trouble connecting right now." }]);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-primary" />
            AI Wellness Companion
          </h1>
          <p className="text-muted-foreground mt-1">Real-time emotional support and motivation powered by Groq.</p>
        </div>
        
        {/* Personality Toggles (Feature 4) */}
        <div className="flex bg-secondary/50 p-1.5 rounded-2xl border border-border">
           <ModeButton active={mode === "normal"} onClick={() => setMode("normal")} icon={<Bot className="w-4 h-4" />} label="Normal" color="text-primary" />
           <ModeButton active={mode === "hype"} onClick={() => setMode("hype")} icon={<Flame className="w-4 h-4" />} label="Hype" color="text-orange-500" />
           <ModeButton active={mode === "roast"} onClick={() => setMode("roast")} icon={<Laugh className="w-4 h-4" />} label="Roast" color="text-pink-500" />
        </div>
      </div>

      <Card className="flex-1 glass-card border-none overflow-hidden flex flex-col glow-indigo">
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide" ref={scrollRef}>
           <AnimatePresence>
             {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={cn(
                    "flex items-start gap-4 max-w-[85%]",
                    m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-primary-foreground",
                    m.role === "user" ? "bg-accent glow-cyan" : "bg-primary glow-indigo"
                  )}>
                    {m.role === "user" ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-base shadow-sm",
                    m.role === "user" 
                      ? "bg-accent/10 border border-accent/20 text-foreground rounded-tr-none" 
                      : "bg-secondary text-foreground rounded-tl-none border border-border"
                  )}>
                    {m.content}
                  </div>
                </motion.div>
             ))}
             {loading && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 text-muted-foreground italic text-sm">
                  <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  Thinking...
               </motion.div>
             )}
           </AnimatePresence>
        </CardContent>

        <CardHeader className="p-4 border-t border-border bg-secondary/30">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === "roast" ? "Ready for a roast? Type here..." : "How can I help you today?..."}
              className="h-12 bg-background border-border text-lg rounded-xl focus:ring-primary/50 transition-all"
              disabled={loading}
            />
            <Button 
              type="submit" 
              disabled={loading || !input.trim()} 
              className="h-12 w-12 rounded-xl bg-primary glow-indigo shrink-0"
              size="icon"
            >
               <Send className="w-5 h-5" />
            </Button>
          </form>
          <div className="mt-2 flex gap-3 text-[10px] text-muted-foreground overflow-x-auto pb-1">
             <SuggestedPrompt onClick={setInput} text="I'm stressed about exams" />
             <SuggestedPrompt onClick={setInput} text="How to stay motivated?" />
             <SuggestedPrompt onClick={setInput} text="Roast my study habits" />
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}

function ModeButton({ active, onClick, icon, label, color }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-1.5 rounded-xl transition-all font-bold text-sm",
        active ? "bg-background shadow-md " + color : "text-muted-foreground opacity-50 hover:opacity-100"
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function SuggestedPrompt({ text, onClick }: any) {
  return (
    <button
      onClick={() => onClick(text)}
      className="whitespace-nowrap px-4 py-1.5 border border-border rounded-full hover:bg-secondary hover:text-foreground transition-all uppercase tracking-widest text-[10px] bg-secondary/30"
    >
      {text}
    </button>
  );
}
