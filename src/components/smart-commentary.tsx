"use client";

import {
  Info,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Scissors,
  XCircle,
  MoveDiagonal,
} from "lucide-react";

type CutMode = "straight" | "diagonal";

interface SmartCommentaryProps {
  mode: "blueprint" | "reality";
  isBetter?: boolean;
  missingLen?: number;
  overhang?: number;
  tOptMax?: number;
  currentLongSide?: number;
  animationPhase?: "idle" | "animating" | "complete";
  optimizedMax?: number;
  standardMax?: number;
  cutMode?: CutMode;
  resultWidth?: number;
  resultHeight?: number;
  improvementPercent?: number;
}

export function SmartCommentary({
  mode,
  isBetter = false,
  missingLen = 0,
  overhang = 0,
  tOptMax = 0,
  currentLongSide = 0,
  animationPhase = "idle",
  optimizedMax = 0,
  standardMax = 0,
  cutMode = "straight",
  resultWidth,
  resultHeight,
  improvementPercent,
}: SmartCommentaryProps) {
  // Calculate improvement percentage
  const improvement =
    improvementPercent !== undefined
      ? improvementPercent
      : standardMax > 0
        ? ((optimizedMax - standardMax) / standardMax) * 100
        : 0;

  const renderBlueprintContent = () => {
    if (cutMode === "diagonal") {
      return renderDiagonalContent();
    }

    // During animation
    if (animationPhase === "animating") {
      return (
        <div className="flex items-start gap-2">
          <Scissors size={16} className="text-[#C2410C] mt-0.5 shrink-0 animate-pulse" />
          <div>
            <p className="font-bold text-[#C2410C] font-[family-name:var(--font-fraunces)]">
              Cutting & Repositioning...
            </p>
            <p className="mt-1 text-[#8C8479] text-xs">
              Watch as we cut the fabric in half and restitch the pieces side-by-side.
            </p>
          </div>
        </div>
      );
    }

    // After animation completes
    if (animationPhase === "complete") {
      if (isBetter) {
        return (
          <div className="flex items-start gap-2">
            <CheckCircle2 size={16} className="text-[#15803d] mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-[#15803d] font-[family-name:var(--font-fraunces)]">
                Optimization Success!
              </p>
              <p className="mt-1 text-[#8C8479] text-xs">
                New shape: <span className="font-mono font-bold">{(currentLongSide / 2).toFixed(2)}m × {(standardMax * 2).toFixed(2)}m</span>
              </p>
              <p className="mt-1 text-[#15803d] text-xs font-bold">
                +{improvement.toFixed(0)}% larger circle!
              </p>
            </div>
          </div>
        );
      } else {
        return (
          <div className="flex items-start gap-2">
            <XCircle size={16} className="text-[#B45309] mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-[#B45309] font-[family-name:var(--font-fraunces)]">
                No Improvement
              </p>
              <p className="mt-1 text-[#8C8479] text-xs">
                The fabric isn&apos;t long enough. The optimized circle ({optimizedMax.toFixed(2)}m) equals the original.
              </p>
              <p className="mt-2 text-[#B45309] text-xs">
                💡 Try making Length A at least <span className="font-mono font-bold">{(standardMax * 2).toFixed(1)}m</span>
              </p>
            </div>
          </div>
        );
      }
    }

    // Idle state - show prediction
    if (isBetter) {
      return (
        <div className="flex items-start gap-2">
          <CheckCircle2 size={16} className="text-[#15803d] mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-[#15803d] font-[family-name:var(--font-fraunces)]">
              Can Be Optimized!
            </p>
            <p className="mt-1 text-[#8C8479] text-xs">
              Press <span className="font-bold">Animate Cut</span> to see how cutting & restitching creates a larger circle.
            </p>
            <p className="mt-1 text-[#15803d] text-xs font-mono">
              {standardMax.toFixed(2)}m → {optimizedMax.toFixed(2)}m (+{improvement.toFixed(0)}%)
            </p>
          </div>
        </div>
      );
    } else {
      return (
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
              length (2 × Width)
            </p>
            <p className="text-xs text-[#B45309] mt-1 font-mono">
              Short by: {missingLen.toFixed(2)}m
            </p>
            <p className="mt-2 text-[#8C8479] text-xs italic">
              Try animating anyway to see why!
            </p>
          </div>
        </div>
      );
    }
  };

  const renderDiagonalContent = () => {
    const newWidth = resultWidth ?? 2 * currentLongSide; // fallback
    const newHeight = resultHeight ?? currentLongSide;

    if (animationPhase === "animating") {
      return (
        <div className="flex items-start gap-2">
          <MoveDiagonal size={16} className="text-[#C2410C] mt-0.5 shrink-0 animate-pulse" />
          <div>
            <p className="font-bold text-[#C2410C] font-[family-name:var(--font-fraunces)]">
              Sliding Triangles...
            </p>
            <p className="mt-1 text-[#8C8479] text-xs">
              Watch how cutting diagonally and sliding the pieces creates a parallelogram shape.
            </p>
          </div>
        </div>
      );
    }

    if (animationPhase === "complete") {
      return (
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            {isBetter ? (
              <CheckCircle2 size={16} className="text-[#15803d] mt-0.5 shrink-0" />
            ) : (
              <AlertTriangle size={16} className="text-[#B45309] mt-0.5 shrink-0" />
            )}

            <div>
              <p
                className={`font-bold font-[family-name:var(--font-fraunces)] ${
                  isBetter ? "text-[#15803d]" : "text-[#B45309]"
                }`}
              >
                {isBetter ? "Diagonal Success" : "Limited Gain"}
              </p>
              <p className="mt-1 text-[#8C8479] text-xs">
                Parallelogram formed:{" "}
                <span className="font-mono font-bold text-[#3D342B]">
                  {newHeight.toFixed(2)}m × {newWidth.toFixed(2)}m
                </span>
              </p>
              <p
                className={`mt-1 text-xs font-bold ${
                  isBetter ? "text-[#15803d]" : "text-[#B45309]"
                }`}
              >
                {isBetter
                  ? `+${improvement.toFixed(0)}% larger circle`
                  : `Circle: Ø ${optimizedMax.toFixed(2)}m (worse than straight)`}
              </p>
            </div>
          </div>
          {!isBetter && (
            <>
              <p className="text-[11px] text-[#8C8479] leading-snug">
                The parallelogram&apos;s diagonal sides limit the inscribed circle.
              </p>
              <p className="text-[10px] font-mono bg-[#F5F2EB] px-2 py-1 rounded mt-1">
                Formula: d = min(L, LW/√(L²+W²))
              </p>
            </>
          )}
        </div>
      );
    }

    // Idle state for diagonal
    return (
      <div className="flex items-start gap-2">
        <MoveDiagonal size={16} className="text-[#C2410C] mt-0.5 shrink-0" />
        <div>
          <p className="font-bold text-[#3D342B] font-[family-name:var(--font-fraunces)]">
            Diagonal Cut Ready
          </p>
          <p className="mt-1 text-[#8C8479] text-xs">
            Parallelogram formed by sliding triangles. Inscribed circle diameter:
          </p>
          <p className="mt-1 text-xs font-mono bg-[#F5F2EB] px-2 py-1 rounded">
            d = min(L, LW/√(L²+W²))
          </p>
          <p className="mt-1 text-xs text-[#B45309] italic">Usually smaller than straight cut!</p>
        </div>
      </div>
    );
  };

  return (
    <div className="absolute top-20 right-4 pointer-events-none flex flex-col gap-2 items-end z-10 max-w-[240px]">
      <div className="bg-white/95 backdrop-blur-sm shadow-lg border border-[#E8E4DC] p-4 rounded-2xl animate-slide-in-right">
        <div className="flex items-center gap-2 mb-3 text-[#8C8479] text-[10px] font-bold uppercase tracking-widest">
          <Info size={12} className="text-[#C2410C]" />
          {mode === "blueprint" 
            ? animationPhase === "animating" 
              ? "Animating..." 
              : animationPhase === "complete"
                ? "Result"
                : "Optimization Logic"
            : "Drape Analysis"
          }
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-[#3D342B]">
          {mode === "blueprint" ? (
            renderBlueprintContent()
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
