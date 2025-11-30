"use client";

import { useState } from "react";
import {
  X,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  BookOpen,
  Target,
  Scissors,
  HelpCircle,
} from "lucide-react";

interface EducationalOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const SLIDES = [
  {
    id: "intro",
    title: "The Tablecloth Problem",
    subtitle: "A Classic Geometry Puzzle",
    icon: BookOpen,
    content: (
      <div className="space-y-4">
        <p className="text-lg leading-relaxed">
          You have a <span className="font-bold text-[#C2410C]">rectangular piece of fabric</span>.
          You want to cover a <span className="font-bold text-[#C2410C]">circular table</span>.
        </p>
        <p className="leading-relaxed text-[#8C8479]">
          The obvious approach: cut the largest circle that fits inside your rectangle. 
          But geometry holds a surprise...
        </p>
        <div className="bg-[#F5F2EB] rounded-xl p-4 border border-[#E8E4DC] mt-6">
          <p className="text-sm font-medium text-[#3D342B]">
            💡 With a clever cut and restitch, you can often cover a 
            <span className="font-bold text-[#15803d]"> LARGER</span> table!
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "problem",
    title: "The Standard Approach",
    subtitle: "What Most People Do",
    icon: Target,
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          Given a rectangle with sides <span className="font-mono bg-[#F5F2EB] px-2 py-0.5 rounded">A</span> and{" "}
          <span className="font-mono bg-[#F5F2EB] px-2 py-0.5 rounded">B</span>:
        </p>
        <div className="bg-white rounded-xl p-5 border border-[#E8E4DC] text-center">
          <p className="text-sm text-[#8C8479] mb-2">Standard Maximum Circle Diameter</p>
          <p className="text-3xl font-mono font-bold text-[#3D342B]">
            d = min(A, B)
          </p>
          <p className="text-sm text-[#8C8479] mt-2">
            The circle is limited by the <span className="font-semibold">shorter</span> side
          </p>
        </div>
        <p className="text-sm text-[#8C8479] leading-relaxed">
          If your fabric is 4m × 1m, you can only cut a 1m diameter circle. 
          All that extra length is wasted!
        </p>
      </div>
    ),
  },
  {
    id: "insight",
    title: "The Clever Insight",
    subtitle: "Scissors to the Rescue",
    icon: Scissors,
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          What if we <span className="font-bold text-[#C2410C]">cut the rectangle in half</span> along 
          its length, then <span className="font-bold text-[#C2410C]">stitch the pieces side-by-side</span>?
        </p>
        <div className="bg-white rounded-xl p-5 border border-[#E8E4DC] space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-24 text-[#8C8479]">Before:</span>
            <span className="font-mono font-bold">4m × 1m</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#E8E4DC]" />
            <Scissors size={16} className="text-[#C2410C]" />
            <div className="flex-1 h-px bg-[#E8E4DC]" />
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="w-24 text-[#8C8479]">After:</span>
            <span className="font-mono font-bold text-[#15803d]">2m × 2m</span>
          </div>
        </div>
        <p className="text-sm text-[#8C8479]">
          We&apos;ve traded length for width — and now we can cut a <span className="font-bold text-[#15803d]">2m diameter circle</span>!
        </p>
      </div>
    ),
  },
  {
    id: "math",
    title: "The Mathematics",
    subtitle: "When Does This Work?",
    icon: Lightbulb,
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed text-sm">
          Let <span className="font-mono">L</span> = longer side, <span className="font-mono">W</span> = shorter side.
        </p>
        <div className="bg-white rounded-xl p-5 border border-[#E8E4DC] space-y-4">
          <div>
            <p className="text-xs text-[#8C8479] mb-1">Standard circle diameter:</p>
            <p className="text-xl font-mono font-bold text-[#3D342B]">d₁ = W</p>
          </div>
          <div className="h-px bg-[#E8E4DC]" />
          <div>
            <p className="text-xs text-[#8C8479] mb-1">Optimized circle diameter:</p>
            <p className="text-xl font-mono font-bold text-[#15803d]">d₂ = min(L/2, 2W)</p>
          </div>
        </div>
        <div className="bg-[#FEF3C7] rounded-xl p-4 border border-[#F59E0B]/20">
          <p className="text-sm font-medium text-[#92400E]">
            ✨ <span className="font-bold">Key Insight:</span> Optimization works when L &gt; 2W
          </p>
          <p className="text-xs text-[#92400E]/80 mt-1">
            The fabric must be at least twice as long as it is wide.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "practical",
    title: "Real-World Applications",
    subtitle: "Why This Matters",
    icon: Sparkles,
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          This isn&apos;t just abstract math — it has real uses:
        </p>
        <div className="space-y-3">
          {[
            { emoji: "🪡", title: "Quilting & Sewing", desc: "Maximize fabric usage" },
            { emoji: "🍽️", title: "Event Planning", desc: "Cover more tables with less cloth" },
            { emoji: "📦", title: "Manufacturing", desc: "Optimize material cutting" },
            { emoji: "🎨", title: "Art & Design", desc: "Create larger circular canvases" },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-[#E8E4DC]">
              <span className="text-xl">{item.emoji}</span>
              <div>
                <p className="font-semibold text-sm text-[#3D342B]">{item.title}</p>
                <p className="text-xs text-[#8C8479]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "try",
    title: "Now You Try!",
    subtitle: "Explore & Experiment",
    icon: Target,
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          Use the sliders to explore different fabric dimensions. Watch how the optimization changes!
        </p>
        <div className="bg-[#ECFDF5] rounded-xl p-4 border border-[#15803d]/20 space-y-3">
          <p className="font-semibold text-[#15803d] text-sm">🎯 Challenges to try:</p>
          <ul className="text-sm text-[#166534] space-y-2">
            <li className="flex items-start gap-2">
              <span>1.</span>
              <span>Find a case where optimization <span className="font-bold">doubles</span> the circle size</span>
            </li>
            <li className="flex items-start gap-2">
              <span>2.</span>
              <span>Find the &quot;breakeven&quot; point where standard = optimized</span>
            </li>
            <li className="flex items-start gap-2">
              <span>3.</span>
              <span>Switch to &quot;Drape&quot; mode and see the 3D result!</span>
            </li>
          </ul>
        </div>
        <p className="text-sm text-[#8C8479] italic">
          Tip: Try setting Length A to 4m and Length B to 1m for a dramatic example.
        </p>
      </div>
    ),
  },
];

export function EducationalOverlay({ isOpen, onClose }: EducationalOverlayProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slide = SLIDES[currentSlide];
  const Icon = slide.icon;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#3D342B]/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-gradient-to-br from-[#C2410C] to-[#EA580C] p-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <X size={18} />
          </button>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Icon size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold font-[family-name:var(--font-fraunces)]">
                {slide.title}
              </h2>
              <p className="text-white/80 text-sm">{slide.subtitle}</p>
            </div>
          </div>
          {/* Progress dots */}
          <div className="flex gap-1.5 mt-4">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === currentSlide
                    ? "bg-white w-6"
                    : "bg-white/40 w-1.5 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">{slide.content}</div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E8E4DC] flex items-center justify-between bg-[#F5F2EB]">
          <button
            onClick={() => setCurrentSlide((s) => Math.max(0, s - 1))}
            disabled={currentSlide === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[#8C8479] hover:text-[#3D342B] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} /> Back
          </button>
          <span className="text-xs text-[#8C8479] font-mono">
            {currentSlide + 1} / {SLIDES.length}
          </span>
          {currentSlide < SLIDES.length - 1 ? (
            <button
              onClick={() => setCurrentSlide((s) => s + 1)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-[#3D342B] text-white hover:bg-[#2A241D] transition-colors"
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-[#15803d] text-white hover:bg-[#166534] transition-colors"
            >
              Start Exploring! <Sparkles size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Help button component
export function HelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider text-[#8C8479] hover:text-[#C2410C] hover:bg-[#F5F2EB] transition-colors"
    >
      <HelpCircle size={14} />
      <span className="hidden sm:inline">How it works</span>
    </button>
  );
}

