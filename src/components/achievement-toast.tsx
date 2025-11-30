"use client";

import { useEffect, useState, useRef } from "react";
import { Trophy, Star, Sparkles, Target } from "lucide-react";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: typeof Trophy;
  color: string;
}

const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-optimization",
    title: "First Optimization!",
    description: "You discovered the cut-and-stitch advantage",
    icon: Star,
    color: "from-[#F59E0B] to-[#EAB308]",
  },
  {
    id: "double-up",
    title: "Double Trouble!",
    description: "You doubled the circle diameter",
    icon: Trophy,
    color: "from-[#15803d] to-[#16a34a]",
  },
  {
    id: "perfect-square",
    title: "Perfect Square!",
    description: "You created an optimally square fabric",
    icon: Target,
    color: "from-[#7C3AED] to-[#8B5CF6]",
  },
  {
    id: "area-master",
    title: "Area Master!",
    description: "You tripled the coverable area",
    icon: Sparkles,
    color: "from-[#C2410C] to-[#EA580C]",
  },
];

interface AchievementToastProps {
  sideA: number;
  sideB: number;
  standardMax: number;
  optimizedMax: number;
  isBetter: boolean;
  animationComplete: boolean;
}

export function AchievementToast({
  sideA,
  sideB,
  standardMax,
  optimizedMax,
  isBetter,
  animationComplete,
}: AchievementToastProps) {
  const [unlockedAchievements, setUnlockedAchievements] = useState<Set<string>>(new Set());
  const [showToast, setShowToast] = useState<Achievement | null>(null);
  
  // Track previous animation complete state to detect when it becomes true
  const prevAnimationCompleteRef = useRef(false);

  useEffect(() => {
    // Only trigger achievements when animation just completed (transition from false to true)
    const justCompleted = animationComplete && !prevAnimationCompleteRef.current;
    prevAnimationCompleteRef.current = animationComplete;
    
    // Don't show achievements unless animation just completed
    if (!justCompleted) return;

    const checkAchievements = () => {
      const newAchievements: string[] = [];
      const improvement = optimizedMax / standardMax;
      const longSide = Math.max(sideA, sideB);
      const shortSide = Math.min(sideA, sideB);

      // First optimization
      if (isBetter && !unlockedAchievements.has("first-optimization")) {
        newAchievements.push("first-optimization");
      }

      // Double up - 100% improvement
      if (improvement >= 2 && !unlockedAchievements.has("double-up")) {
        newAchievements.push("double-up");
      }

      // Perfect square - L = 2W
      if (
        Math.abs(longSide - shortSide * 2) < 0.15 &&
        !unlockedAchievements.has("perfect-square")
      ) {
        newAchievements.push("perfect-square");
      }

      // Area master - 3x area (sqrt(3) ≈ 1.73x diameter)
      if (improvement >= 1.73 && !unlockedAchievements.has("area-master")) {
        newAchievements.push("area-master");
      }

      if (newAchievements.length > 0) {
        const achievementId = newAchievements[0];
        const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);
        if (achievement) {
          setShowToast(achievement);
          setUnlockedAchievements((prev) => new Set([...prev, achievementId]));
          setTimeout(() => setShowToast(null), 4000);
        }
      }
    };

    checkAchievements();
  }, [animationComplete, sideA, sideB, standardMax, optimizedMax, isBetter, unlockedAchievements]);

  if (!showToast) return null;

  const Icon = showToast.icon;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-scale-in">
      <div className={`bg-gradient-to-r ${showToast.color} text-white rounded-2xl shadow-2xl p-4 flex items-center gap-4 min-w-[300px]`}>
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
          <Icon size={24} />
        </div>
        <div>
          <p className="font-bold font-[family-name:var(--font-fraunces)]">{showToast.title}</p>
          <p className="text-sm text-white/80">{showToast.description}</p>
        </div>
      </div>
    </div>
  );
}

