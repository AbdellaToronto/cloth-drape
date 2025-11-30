"use client";

import { useState, useEffect } from "react";
import { Lightbulb, X } from "lucide-react";

const TIPS = [
  {
    id: "ratio",
    trigger: (a: number, b: number) => Math.max(a, b) / Math.min(a, b) < 1.5,
    message: "Try making the fabric more elongated — set one side much longer than the other!",
  },
  {
    id: "perfect",
    trigger: (a: number, b: number) => {
      const long = Math.max(a, b);
      const short = Math.min(a, b);
      return Math.abs(long - short * 2) < 0.2;
    },
    message: "You found the sweet spot! When L = 2W, the optimized square is perfect.",
  },
  {
    id: "extreme",
    trigger: (a: number, b: number) => Math.max(a, b) / Math.min(a, b) > 4,
    message: "With very long fabric, the limit becomes L/2. Try the 3D drape view!",
  },
  {
    id: "equal",
    trigger: (a: number, b: number) => Math.abs(a - b) < 0.2,
    message: "With a square fabric, cutting doesn't help — the circle is already maximized!",
  },
];

interface QuickTipsProps {
  sideA: number;
  sideB: number;
}

export function QuickTips({ sideA, sideB }: QuickTipsProps) {
  const [dismissedTips, setDismissedTips] = useState<Set<string>>(new Set());
  const [currentTip, setCurrentTip] = useState<typeof TIPS[0] | null>(null);

  useEffect(() => {
    const activeTip = TIPS.find(
      (tip) => tip.trigger(sideA, sideB) && !dismissedTips.has(tip.id)
    );
    setCurrentTip(activeTip || null);
  }, [sideA, sideB, dismissedTips]);

  if (!currentTip) return null;

  return (
    <div className="animate-slide-in-right">
      <div className="bg-[#FEF3C7] border border-[#F59E0B]/30 rounded-xl p-3 flex items-start gap-3 shadow-sm">
        <div className="w-8 h-8 bg-[#F59E0B]/20 rounded-lg flex items-center justify-center shrink-0">
          <Lightbulb size={16} className="text-[#B45309]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-[#92400E] leading-relaxed">
            {currentTip.message}
          </p>
        </div>
        <button
          onClick={() => setDismissedTips((s) => new Set([...s, currentTip.id]))}
          className="p-1 rounded hover:bg-[#F59E0B]/20 text-[#B45309]/60 hover:text-[#B45309] transition-colors shrink-0"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

