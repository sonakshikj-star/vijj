"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, User, Flame, Laugh, Loader2, MessageSquare, X, Minus, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { chat } from "@/lib/groq";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/forms";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hey! I'm your dashboard companion. How's it going?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"normal" | "hype" | "roast">("normal");
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("chat_history");
    if (saved) {
      setMessages(JSON.parse(saved));
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    if (messages.length > 1) { // Don't save if it's only the default greeting
      localStorage.setItem("chat_history", JSON.stringify(messages));
    }
  }, [messages]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = "en-US";

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
        };

        recognitionRef.current.onerror = () => {
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  // Text to Speech
  const speak = useCallback((text: string) => {
    if (isMuted || typeof window === "undefined") return;
    window.speechSynthesis.cancel(); // Stop any current speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }, [isMuted]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      let systemPrompt = "You are a compassionate AI wellness companion for students.";
      if (mode === "hype") {
        systemPrompt = "You are a high-energy motivational coach. Be intense, use caps, emojis, sports analogies.";
      } else if (mode === "roast") {
        systemPrompt = "Gently roast the student's message in a funny, kind way. Keep it light.";
      }

      const response = await chat([
        { role: "system", content: systemPrompt },
        ...messages,
        userMsg
      ]);

      const aiContent = response || "I'm having trouble connecting.";
      setMessages((prev) => [...prev, { role: "assistant", content: aiContent }]);
      speak(aiContent);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-[380px] h-[580px] mb-4 glass-card border-white/10 bg-background/80 backdrop-blur-3xl shadow-2xl flex flex-col overflow-hidden glow-indigo"
          >
            {/* Widget Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary/10 to-accent/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center glow-indigo relative">
                  <Bot className="w-5 h-5 text-white" />
                  {isListening && (
                    <span className="absolute inset-0 rounded-lg animate-ping bg-accent/40" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest leading-none">Voice Assistant</h3>
                  <span className="text-[10px] text-muted-foreground font-bold">{isListening ? "Listening..." : "Ready"}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                 <button 
                   onClick={() => setIsMuted(!isMuted)} 
                   className={cn("p-2 rounded-lg transition-colors", isMuted ? "text-destructive" : "text-muted-foreground hover:bg-secondary")}
                 >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                 </button>
                  <button 
                    onClick={() => {
                       if (confirm("Clear your chat history?")) {
                         const initial: Message[] = [{ role: "assistant", content: "Hey! I'm your dashboard companion. How's it going?" }];
                         setMessages(initial);
                         localStorage.removeItem("chat_history");
                       }
                    }} 
                    className="p-2 text-muted-foreground hover:text-destructive hover:bg-secondary rounded-lg transition-colors"
                  >
                     <X className="w-4 h-4" />
                  </button>
                  <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-secondary rounded-lg transition-colors">
                     <Minus className="w-4 h-4 text-muted-foreground" />
                  </button>
               </div>
            </div>

            {/* Mode Selector */}
            <div className="flex bg-secondary/30 p-1 border-b border-border">
                <ModeTab active={mode === "normal"} onClick={() => setMode("normal")} icon={<Bot className="w-3.5 h-3.5" />} color="text-primary" />
                <ModeTab active={mode === "hype"} onClick={() => setMode("hype")} icon={<Flame className="w-3.5 h-3.5" />} color="text-orange-500" />
                <ModeTab active={mode === "roast"} onClick={() => setMode("roast")} icon={<Laugh className="w-3.5 h-3.5" />} color="text-pink-500" />
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide" ref={scrollRef}>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex items-start gap-3 max-w-[90%]",
                    m.role === "user" ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    m.role === "user" ? "bg-accent glow-cyan" : "bg-primary glow-indigo"
                  )}>
                    {m.role === "user" ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                  </div>
                  <div className={cn(
                    "p-3 rounded-xl text-sm leading-relaxed",
                    m.role === "user" 
                      ? "bg-accent/10 border border-accent/20 text-foreground rounded-tr-none" 
                      : "bg-secondary/50 border border-border text-foreground rounded-tl-none shadow-sm"
                  )}>
                    {m.content}
                  </div>
                </motion.div>
              ))}
              {loading && (
                 <div className="flex items-center gap-2 text-muted-foreground italic text-[10px] font-bold uppercase tracking-widest pl-11">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Thinking...
                 </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border bg-secondary/20">
              <form onSubmit={handleSend} className="flex gap-2">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                    isListening ? "bg-accent text-white animate-pulse glow-cyan" : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                  )}
                >
                  {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                </button>
                <Input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isListening ? "Listening..." : "Message Assistant..."}
                  className="h-10 bg-background border-border text-sm rounded-lg flex-1"
                  disabled={loading}
                />
                <Button 
                  type="submit" 
                  disabled={loading || !input.trim()} 
                  className="h-10 w-10 bg-primary glow-indigo shrink-0"
                  size="icon"
                >
                   <Send className="w-4 h-4 text-white" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button / Icon */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500 relative group",
          isOpen ? "bg-destructive glow-indigo rotate-90" : "bg-primary glow-indigo"
        )}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <X className="w-7 h-7 text-white" />
            </motion.div>
          ) : (
             <motion.div key="icon" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative">
                <Bot className="w-8 h-8 text-white group-hover:rotate-12 transition-transform" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
                </span>
             </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

function ModeTab({ active, onClick, icon, color }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 flex items-center justify-center py-2 transition-all rounded-lg",
        active ? "bg-background shadow-sm " + color : "text-muted-foreground hover:bg-secondary/50"
      )}
    >
      {icon}
    </button>
  );
}
