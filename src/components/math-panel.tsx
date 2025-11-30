"use client";

import { useMemo } from "react";
import { Trophy, TrendingUp, Equal, AlertTriangle } from "lucide-react";

interface MathPanelProps {
  sideA: number;
  sideB: number;
  standardMax: number;
  optimizedMax: number;
  isBetter: boolean;
}

export function MathPanel({
  sideA,
  sideB,
  standardMax,
  optimizedMax,
  isBetter,
}: MathPanelProps) {
  const longSide = Math.max(sideA, sideB);
  const shortSide = Math.min(sideA, sideB);
  const improvement = ((optimizedMax - standardMax) / standardMax) * 100;
  const areaImprovement = ((optimizedMax ** 2 - standardMax ** 2) / standardMax ** 2) * 100;

  const status = useMemo(() => {
    if (!isBetter) {
      const neededLength = shortSide * 2;
      const deficit = neededLength - longSide;
      return {
        type: "not-optimal" as const,
        message: `Need ${deficit.toFixed(2)}m more length`,
        hint: `Set the long side to at least ${neededLength.toFixed(1)}m to enable optimization`,
      };
    }
    if (improvement > 80) {
      return {
        type: "amazing" as const,
        message: "Incredible optimization!",
        hint: "You've nearly doubled the circle diameter!",
      };
    }
    if (improvement > 40) {
      return {
        type: "great" as const,
        message: "Excellent improvement!",
        hint: "The cut-and-stitch really pays off here.",
      };
    }
    return {
      type: "good" as const,
      message: "Optimization active",
      hint: "Try increasing the length for even better results.",
    };
  }, [isBetter, improvement, shortSide, longSide]);

  return (
    <div className="bg-white rounded-2xl border border-[#E8E4DC] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-[#F5F2EB] border-b border-[#E8E4DC]">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#8C8479]">
          📐 Live Calculations
        </h3>
      </div>

      <div className="p-4 space-y-4">
        {/* Input dimensions */}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-[#F5F2EB] rounded-lg p-3">
            <p className="text-[10px] text-[#8C8479] font-bold uppercase">Long Side (L)</p>
            <p className="text-xl font-mono font-bold text-[#3D342B]">{longSide.toFixed(1)}m</p>
          </div>
          <div className="bg-[#F5F2EB] rounded-lg p-3">
            <p className="text-[10px] text-[#8C8479] font-bold uppercase">Short Side (W)</p>
            <p className="text-xl font-mono font-bold text-[#3D342B]">{shortSide.toFixed(1)}m</p>
          </div>
        </div>

        {/* Formula display */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-[#F5F2EB] rounded-lg">
            <div>
              <p className="text-[10px] text-[#8C8479] font-bold uppercase">Standard Method</p>
              <p className="text-xs text-[#8C8479] font-mono">d = W</p>
            </div>
            <p className="text-lg font-mono font-bold text-[#3D342B]">
              Ø {standardMax.toFixed(2)}m
            </p>
          </div>

          <div className={`flex items-center justify-between p-3 rounded-lg border-2 ${
            isBetter 
              ? "bg-[#ECFDF5] border-[#15803d]/30" 
              : "bg-[#FEF3C7] border-[#F59E0B]/30"
          }`}>
            <div>
              <p className={`text-[10px] font-bold uppercase ${isBetter ? "text-[#15803d]" : "text-[#B45309]"}`}>
                Optimized Method
              </p>
              <p className={`text-xs font-mono ${isBetter ? "text-[#166534]" : "text-[#92400E]"}`}>
                d = min(L/2, 2W)
              </p>
            </div>
            <p className={`text-lg font-mono font-bold ${isBetter ? "text-[#15803d]" : "text-[#B45309]"}`}>
              Ø {optimizedMax.toFixed(2)}m
            </p>
          </div>
        </div>

        {/* Status indicator */}
        <div className={`rounded-xl p-4 ${
          status.type === "amazing" ? "bg-gradient-to-r from-[#15803d] to-[#16a34a] text-white" :
          status.type === "great" ? "bg-[#ECFDF5] text-[#15803d]" :
          status.type === "good" ? "bg-[#F5F2EB] text-[#3D342B]" :
          "bg-[#FEF3C7] text-[#92400E]"
        }`}>
          <div className="flex items-center gap-2 mb-1">
            {status.type === "amazing" && <Trophy size={16} />}
            {status.type === "great" && <TrendingUp size={16} />}
            {status.type === "good" && <Equal size={16} />}
            {status.type === "not-optimal" && <AlertTriangle size={16} />}
            <span className="font-bold text-sm">{status.message}</span>
          </div>
          <p className={`text-xs ${status.type === "amazing" ? "text-white/80" : "opacity-80"}`}>
            {status.hint}
          </p>
        </div>

        {/* Improvement stats */}
        {isBetter && (
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-[#ECFDF5] rounded-lg p-3 border border-[#15803d]/20">
              <p className="text-[10px] text-[#15803d] font-bold uppercase">Diameter ↑</p>
              <p className="text-xl font-bold text-[#15803d]">+{improvement.toFixed(0)}%</p>
            </div>
            <div className="bg-[#ECFDF5] rounded-lg p-3 border border-[#15803d]/20">
              <p className="text-[10px] text-[#15803d] font-bold uppercase">Area ↑</p>
              <p className="text-xl font-bold text-[#15803d]">+{areaImprovement.toFixed(0)}%</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

