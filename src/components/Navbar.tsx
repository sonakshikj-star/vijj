"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Smile, History, BookOpen, Clock, FolderClosed, FileText, MessageSquare, User, LogOut, Trophy, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
const NavItem = ({ href, label, icon: Icon }: { href: string; label: string; icon: any }) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={cn(
        "relative flex flex-col md:flex-row items-center gap-1 md:gap-4 px-2 py-2 md:px-4 md:py-3 md:rounded-xl transition-all duration-300 font-bold shrink-0 md:shrink border border-transparent",
        isActive 
          ? "text-primary-foreground" 
          : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground md:rounded-xl"
      )}
    >
      <Icon className="w-5 h-5 md:w-5 md:h-5 z-10 relative" />
      <span className="text-[10px] md:text-sm z-10 relative">{label}</span>
      {isActive && (
        <motion.div 
          layoutId="nav-active"
          className="absolute inset-x-2 inset-y-1 md:inset-0 bg-primary rounded-lg md:rounded-xl md:shadow-lg md:glow-indigo -z-10"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
    </Link>
  );
};

export function Navbar() {
  return (
    <nav className="fixed bottom-0 md:relative left-0 z-50 w-full md:w-64 md:h-screen glass-card md:border-r border-white/5 bg-background/80 backdrop-blur-2xl flex flex-row md:flex-col md:p-6 p-2 h-[72px] md:h-auto overflow-hidden">
      
      {/* Brand */}
      <div className="hidden md:flex items-center gap-3 group cursor-pointer mb-8">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg glow-indigo group-hover:rotate-12 transition-transform shrink-0">
          <Smile className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-black tracking-tighter uppercase leading-tight whitespace-nowrap">
          Mood AI
        </span>
      </div>

      {/* Nav Links */}
      <div className="flex flex-row md:flex-col items-center md:items-stretch justify-around md:justify-start overflow-x-auto md:overflow-y-auto w-full md:gap-2 px-1 scrollbar-hide">
        <NavItem href="/dashboard" label="Home" icon={Home} />
        <NavItem href="/mood/log" label="Log" icon={Smile} />
        <NavItem href="/mood/history" label="History" icon={History} />
        <NavItem href="/mood/capsule" label="Capsule" icon={Clock} />
        <NavItem href="/flashcards" label="Study" icon={BookOpen} />
        <NavItem href="/notes" label="Rewards" icon={Trophy} />
        <NavItem href="/reports" label="Mind Gym" icon={Gamepad2} />
        <NavItem href="/chatbot" label="AI" icon={MessageSquare} />
      </div>

      {/* User Profile / Footer (Desktop Only) */}
      <div className="hidden md:flex items-center gap-4 mt-auto pt-6 border-t border-border">
        <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center text-xs font-bold border border-border cursor-pointer hover:border-primary/50 transition-colors shrink-0">
          U
        </div>
        <div className="flex flex-col">
           <span className="text-sm font-bold">StudentUser</span>
           <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Level 4</span>
        </div>
      </div>
    </nav>
  );
}
