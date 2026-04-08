"use client";

/**
 * Gamification Logic Tier
 * Handles XP, Levels, and Quests using localStorage.
 */

export interface Quest {
  id: string;
  title: string;
  xp: number;
  completed: boolean;
  icon: string;
}

export const INITIAL_QUESTS: Quest[] = [
  { id: "log_mood", title: "Log your daily mood", xp: 100, completed: false, icon: "Smile" },
  { id: "ai_chat", title: "Chat with Wellness AI", xp: 50, completed: false, icon: "MessageSquare" },
  { id: "flashcards", title: "Review 5 Flashcards", xp: 75, completed: false, icon: "BookOpen" },
  { id: "time_capsule", title: "Seal a message for later", xp: 150, completed: false, icon: "Clock" },
];

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  badges: string[];
}

export function getUserStats(): UserStats {
  const saved = localStorage.getItem("user_stats");
  if (saved) return JSON.parse(saved);
  return { xp: 450, level: 4, streak: 5, badges: ["Early Bird"] };
}

export function saveUserStats(stats: UserStats) {
  localStorage.setItem("user_stats", JSON.stringify(stats));
}

export function addXP(amount: number): UserStats {
  const stats = getUserStats();
  stats.xp += amount;
  
  // Simple level up logic: 1000 XP per level
  if (stats.xp >= stats.level * 1000) {
    stats.level += 1;
  }
  
  saveUserStats(stats);
  return stats;
}
