"use client";

import { Info, Lightbulb, CheckCircle2, AlertTriangle } from "lucide-react";

interface SmartCommentaryProps {
  mode: "blueprint" | "reality";
  isBetter?: boolean;
  missingLen?: number;
  overhang?: number;
  tOptMax?: number;
  currentLongSide?: number;
}

export function SmartCommentary({
  mode,
  isBetter = false,
  missingLen = 0,
  overhang = 0,
  tOptMax = 0,
  currentLongSide = 0,
}: SmartCommentaryProps) {
  return (
    <div className="absolute top-4 right-4 pointer-events-none flex flex-col gap-2 items-end z-10 max-w-[240px]">
      <div className="bg-white/95 backdrop-blur-sm shadow-lg border border-[#E8E4DC] p-4 rounded-2xl animate-slide-in-right">
        <div className="flex items-center gap-2 mb-3 text-[#8C8479] text-[10px] font-bold uppercase tracking-widest">
          <Info size={12} className="text-[#C2410C]" />
          {mode === "blueprint" ? "Optimization Logic" : "Drape Analysis"}
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-[#3D342B]">
          {mode === "blueprint" ? (
            isBetter ? (
              <>
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={16} className="text-[#15803d] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-[#15803d] font-[family-name:var(--font-fraunces)]">
                      Optimization Success
                    </p>
                    <p className="mt-1 text-[#8C8479] text-xs">
                      Cut length in half, restitch sides → doubled effective width.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start gap-2">
                  <AlertTriangle size={16} className="text-[#B45309] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-[#B45309] font-[family-name:var(--font-fraunces)]">
                      Fabric Too Short
                    </p>
                    <p className="mt-1 text-[#8C8479] text-xs">
                      Need{" "}
                      <span className="font-mono font-bold text-[#3D342B]">
                        {(currentLongSide + missingLen).toFixed(2)}m
                      </span>{" "}
                      total (2 × Width)
                    </p>
                    <p className="text-xs text-[#B45309] mt-1 font-mono">
                      Short by: {missingLen.toFixed(2)}m
                    </p>
                  </div>
                </div>
              </>
            )
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[#8C8479] text-xs font-bold uppercase">
                  Cloth Diameter
                </span>
                <span className="text-lg font-bold font-mono text-[#3D342B]">
                  Ø {tOptMax.toFixed(2)}m
                </span>
              </div>
              <hr className="border-[#E8E4DC]" />
              <div className="flex items-start gap-2">
                <Lightbulb size={14} className="text-[#C2410C] mt-0.5 shrink-0" />
                <div>
                  {overhang < 0 ? (
                    <p className="text-[#B45309] font-semibold text-xs">
                      Table too large! Cloth won&apos;t cover edges.
                    </p>
                  ) : overhang < 0.15 ? (
                    <p className="text-xs">
                      <span className="font-mono font-bold">{overhang.toFixed(2)}m</span> drop
                      — Short, casual look. Good for cafes.
                    </p>
                  ) : overhang < 0.3 ? (
                    <p className="text-xs text-[#15803d]">
                      <span className="font-mono font-bold">{overhang.toFixed(2)}m</span> drop
                      — Perfect standard dining coverage.
                    </p>
                  ) : (
                    <p className="text-xs">
                      <span className="font-mono font-bold">{overhang.toFixed(2)}m</span> drop
                      — Luxurious formal drape.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

