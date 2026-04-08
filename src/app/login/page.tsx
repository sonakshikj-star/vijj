"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Smile, ArrowRight, Globe } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Redirect if already logged in
    const storedUser = localStorage.getItem("mood_user");
    if (storedUser) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    
    try {
      // Simulation of user storage
      localStorage.setItem("mood_user", JSON.stringify({ username, id: crypto.randomUUID() }));
      router.push("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] text-center w-full max-w-7xl mx-auto pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full glass-card p-10 glow-indigo"
      >
        <div className="w-20 h-20 bg-primary rounded-2xl mx-auto flex items-center justify-center mb-8 glow-indigo group">
          <Smile className="text-primary-foreground w-12 h-12 group-hover:scale-110 transition-transform" />
        </div>

        <h1 className="text-4xl font-extrabold mb-2 tracking-tight">
          MOOD-AI-<span className="text-primary">TRACKER</span>
        </h1>
        <p className="text-muted-foreground mb-10 text-lg">
          Empowering student wellness with AI-driven insights and academic growth tracking.
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Enter your username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-14 bg-secondary border border-border rounded-xl px-5 text-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all glow-indigo disabled:opacity-50"
          >
            {loading ? "Creating session..." : "Continue to Dashboard"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-border flex items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-accent">92%</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Wellness Rate</span>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-primary">74%</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Placement Boost</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-12 text-sm text-muted-foreground flex items-center gap-2 cursor-pointer hover:text-foreground transition-colors"
      >
        <Globe className="w-4 h-4" />
        <span>Built for Student Hackathon 2024</span>
      </motion.div>
    </div>
  );
}
