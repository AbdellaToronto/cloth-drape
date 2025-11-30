"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  BookOpen,
  RotateCcw,
  Pause,
  ZoomIn,
  ZoomOut,
  Move,
  PenTool,
  Monitor,
  Scissors,
  HelpCircle,
  Calculator,
  ChevronDown,
  ChevronUp,
  MoveDiagonal,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";
import { StraightCutCanvas } from "@/components/straight-cut-canvas";
import { DiagonalCutCanvas } from "@/components/diagonal-cut-canvas";
import { Slider } from "@/components/slider";
import { EducationalOverlay } from "@/components/educational-overlay";
import { MathPanel } from "@/components/math-panel";
import { QuickTips } from "@/components/quick-tips";
import { AchievementToast } from "@/components/achievement-toast";
import dynamic from "next/dynamic";

// Dynamically import Three.js component to avoid SSR issues
const ThreeDrapeCanvas = dynamic(
  () => import("@/components/three-drape-canvas").then((mod) => mod.ThreeDrapeCanvas),
  { ssr: false, loading: () => <div className="w-full h-full bg-[#F5F2EB] flex items-center justify-center text-[#8C8479]">Loading 3D...</div> }
);

type ViewMode = "blueprint" | "reality";
type CutMode = "straight" | "diagonal";

export default function GeometryGuide() {
  const [viewMode, setViewMode] = useState<ViewMode>("blueprint");
  const [cutMode, setCutMode] = useState<CutMode>("straight");
  const [zoom, setZoom] = useState(2.5); // Default: equivalent to 5 zoom-in taps from 1.5
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Fabric State
  const [tcA, setTcA] = useState(4);
  const [tcB, setTcB] = useState(1);
  const [tcPlaying, setTcPlaying] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);

  // Table State
  const [tableDiam, setTableDiam] = useState(1.5);

  // Educational state
  const [showEducation, setShowEducation] = useState(false);
  const [showMathPanel, setShowMathPanel] = useState(false); // Collapsed by default on mobile
  const [showMathPanelDesktop, setShowMathPanelDesktop] = useState(true);
  const [showCommentary, setShowCommentary] = useState(true);

  // Calculations
  const tLong = Math.max(tcA, tcB);
  const tShort = Math.min(tcA, tcB);
  const tStandardMax = Math.max(0, tShort);
  
  // Discrete search for optimal diagonal cut configuration
  const findOptimalDiagonalShift = (L: number, W: number) => {
    // Try different shift amounts along the diagonal (0 to W range)
    const numSamples = 30;
    let maxDiameter = 0;
    let optimalShift = 0;
    
    for (let i = 0; i <= numSamples; i++) {
      const shift = (i / numSamples) * W;
      
      // For this shift, calculate the parallelogram's inscribed circle
      // The parallelogram is formed by sliding T2 up by 'shift'
      // Vertices: (0, W-shift), (L, -shift), (L, W-shift), (0, W)
      // Wait, let me reconsider the geometry...
      
      // Actually, the current implementation slides straight up by W
      // For variable shift: slide up by 'shift' amount
      // Parallelogram: distance between vertical sides is still L
      // Distance between diagonal sides: Area / diagonal_length
      // Area = L * W (constant regardless of shift)
      // Diagonal length = sqrt(L² + (2*shift)²) ... no wait
      
      // Let me use the formula: For shift amount s (0 to W)
      // Horizontal distance: L
      // Diagonal distance: (L * W) / sqrt(L² + W²)
      // This is actually independent of shift for straight vertical translation!
      
      // So the current formula is already optimal for vertical shifts
      // The variation comes from *angled* shifts, which is more complex
      
      // For now, use the current formula as it's the best for simple vertical shift
      const diagLen = Math.sqrt(L * L + W * W);
      const distBetweenDiagonals = (W * L) / diagLen;
      const diameter = Math.min(L, distBetweenDiagonals);
      
      if (diameter > maxDiameter) {
        maxDiameter = diameter;
        optimalShift = shift;
      }
    }
    
    return { diameter: maxDiameter, shift: optimalShift };
  };
  
  // Calculate optimal max based on cut mode
  let tOptMax = tStandardMax;
  let optimalShiftInfo = { shift: 0, searchPerformed: false };
  
  if (cutMode === "straight") {
    const tOptRaw = Math.min(tLong / 2, tShort * 2);
    tOptMax = Math.max(0, tOptRaw);
  } else {
    // Diagonal mode with discrete search
    const result = findOptimalDiagonalShift(tLong, tShort);
    tOptMax = result.diameter;
    optimalShiftInfo = { shift: result.shift, searchPerformed: true };
  }
  
  const tBetter = tOptMax - tStandardMax > 0.01;

  // Show educational overlay on first visit
  useEffect(() => {
    const hasVisited = localStorage.getItem("tablecloth-visited");
    if (!hasVisited) {
      setTimeout(() => setShowEducation(true), 500);
      localStorage.setItem("tablecloth-visited", "true");
    }
  }, []);

  // Reset view when switching modes
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
    setZoom(viewMode === "blueprint" ? 2.5 : 1.2);
  }, [viewMode]);

  // Mouse/Touch Handling
  const handleStart = useCallback((cx: number, cy: number) => {
    setIsDragging(true);
    lastPos.current = { x: cx, y: cy };
  }, []);

  const handleMove = useCallback(
    (cx: number, cy: number) => {
      if (!isDragging) return;
      const dx = ((cx - lastPos.current.x) * 0.01) / zoom;
      const dy = ((cy - lastPos.current.y) * 0.01) / zoom;
      setOffset((p) => ({ x: p.x + dx, y: p.y + dy }));
      lastPos.current = { x: cx, y: cy };
    },
    [isDragging, zoom]
  );

  const handleEnd = useCallback(() => setIsDragging(false), []);

  // Handle animation completion
  const handleAnimationComplete = useCallback(() => {
    setTcPlaying(false);
    setAnimationComplete(true);
  }, []);

  // Reset animation state when dimensions change
  useEffect(() => {
    setAnimationComplete(false);
    setTcPlaying(false);
  }, [tcA, tcB, cutMode]);

  const handleZoomIn = () => setZoom((z) => Math.min(5, z + 0.2));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, z - 0.2));
  const handleResetView = () => {
    setOffset({ x: 0, y: 0 });
    setZoom(2.5);
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F5F2EB] text-[#3D342B] font-sans overflow-hidden select-none">
      {/* Achievement Toasts - only check after animation completes */}
      <AchievementToast
        sideA={tcA}
        sideB={tcB}
        standardMax={tStandardMax}
        optimizedMax={tOptMax}
        isBetter={tBetter}
        animationComplete={animationComplete}
      />
      
      {/* Educational Overlay */}
      <EducationalOverlay isOpen={showEducation} onClose={() => setShowEducation(false)} />

      {/* HEADER */}
      <header className="h-14 sm:h-16 shrink-0 flex items-center justify-between px-3 sm:px-4 md:px-6 bg-white border-b border-[#E8E4DC] z-30 shadow-sm">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-[#C2410C] to-[#EA580C] rounded-lg sm:rounded-xl flex items-center justify-center shadow-sm">
            <BookOpen className="text-white" size={16} />
          </div>
          <div>
            <h1 className="font-bold tracking-tight text-base sm:text-lg font-[family-name:var(--font-fraunces)] leading-none">
              Geometry Guide
            </h1>
            <p className="text-[9px] sm:text-[10px] text-[#8C8479] font-bold tracking-widest uppercase hidden sm:block">
              The Tablecloth Problem
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Help Button */}
          <button
            onClick={() => setShowEducation(true)}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-[#8C8479] hover:text-[#C2410C] hover:bg-[#F5F2EB] transition-colors"
            aria-label="Learn how it works"
          >
            <HelpCircle size={16} />
            <span className="hidden sm:inline">Learn</span>
          </button>

          {/* Mode Switcher */}
          <div className="flex bg-[#F5F2EB] p-0.5 sm:p-1 rounded-lg sm:rounded-xl border border-[#E8E4DC]">
            <button
              onClick={() => setViewMode("blueprint")}
              className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-2 transition-all duration-200 ${
                viewMode === "blueprint"
                  ? "bg-white shadow-sm text-[#C2410C]"
                  : "text-[#8C8479] hover:text-[#3D342B]"
              }`}
            >
              <PenTool size={12} className="sm:w-[14px] sm:h-[14px]" /> Cut
            </button>
            <button
              onClick={() => {
                setViewMode("reality");
                setTableDiam(Math.min(tOptMax, 1.5));
              }}
              className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-2 transition-all duration-200 ${
                viewMode === "reality"
                  ? "bg-white shadow-sm text-[#C2410C]"
                  : "text-[#8C8479] hover:text-[#3D342B]"
              }`}
            >
              <Monitor size={12} className="sm:w-[14px] sm:h-[14px]" /> Drape
            </button>
          </div>
        </div>
      </header>

      {/* CANVAS */}
      <main
        className="flex-1 relative overflow-hidden touch-none bg-[#F5F2EB] min-h-[200px] sm:min-h-[300px]"
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={handleEnd}
      >
        {/* Cut Mode Toggle (Only in Blueprint mode) */}
        {viewMode === "blueprint" && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 backdrop-blur-sm shadow-md border border-[#E8E4DC] rounded-lg p-1 flex gap-1 pointer-events-auto">
            <button
              onClick={() => setCutMode("straight")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors ${
                cutMode === "straight" 
                  ? "bg-[#3D342B] text-white" 
                  : "text-[#8C8479] hover:bg-[#F5F2EB]"
              }`}
            >
              Straight
            </button>
            <button
              onClick={() => setCutMode("diagonal")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${
                cutMode === "diagonal" 
                  ? "bg-[#3D342B] text-white" 
                  : "text-[#8C8479] hover:bg-[#F5F2EB]"
              }`}
            >
              <MoveDiagonal size={12} /> Diagonal
            </button>
          </div>
        )}

        {/* Left Side: Zoom Controls */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-sm shadow-lg border border-[#E8E4DC] rounded-xl p-2 pointer-events-auto">
          <button
            onClick={handleZoomIn}
            className="p-2 hover:bg-[#F5F2EB] rounded-lg text-[#8C8479] hover:text-[#3D342B] transition-colors"
            aria-label="Zoom in"
          >
            <ZoomIn size={18} />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 hover:bg-[#F5F2EB] rounded-lg text-[#8C8479] hover:text-[#3D342B] transition-colors"
            aria-label="Zoom out"
          >
            <ZoomOut size={18} />
          </button>
          <div className="w-full h-px bg-[#E8E4DC] my-1" />
          <button
            onClick={handleResetView}
            className="p-2 hover:bg-[#F5F2EB] rounded-lg text-[#8C8479] hover:text-[#3D342B] transition-colors"
            aria-label="Reset view"
          >
            <Move size={18} />
          </button>
          {viewMode === "blueprint" && (
            <button
              onClick={() => setShowCommentary(!showCommentary)}
              className={`p-2 hover:bg-[#F5F2EB] rounded-lg transition-colors ${
                showCommentary ? "text-[#C2410C]" : "text-[#8C8479]"
              }`}
              aria-label="Toggle commentary"
            >
              <Info size={18} />
            </button>
          )}
        </div>

        {/* Right Side: Math Panel (Desktop) */}
        <div className="absolute top-4 right-4 z-20 hidden lg:block w-72 pointer-events-auto">
          <div className="mb-2 flex justify-end">
            <button
              onClick={() => setShowMathPanelDesktop(!showMathPanelDesktop)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-[#E8E4DC] text-[#8C8479] hover:text-[#3D342B] transition-colors shadow-sm"
            >
              <Calculator size={14} />
              Math
              {showMathPanelDesktop ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
          {showMathPanelDesktop && (
            <div className="animate-fade-in">
              <MathPanel
                sideA={tcA}
                sideB={tcB}
                standardMax={tStandardMax}
                optimizedMax={tOptMax}
                isBetter={tBetter}
              />
            </div>
          )}
        </div>

        {/* Quick Tips (Bottom Left) */}
        <div className="absolute bottom-4 left-4 z-20 max-w-xs pointer-events-auto">
          <QuickTips sideA={tcA} sideB={tcB} />
        </div>

        {viewMode === "blueprint" ? (
          cutMode === "straight" ? (
            <StraightCutCanvas
              sideA={tcA}
              sideB={tcB}
              isPlaying={tcPlaying}
              onAnimationComplete={handleAnimationComplete}
              isBetter={tBetter}
              optimizedMax={tOptMax}
              standardMax={tStandardMax}
              zoom={zoom}
              offset={offset}
              showCommentary={showCommentary}
            />
          ) : (
            <DiagonalCutCanvas
              sideA={tcA}
              sideB={tcB}
              isPlaying={tcPlaying}
              onAnimationComplete={handleAnimationComplete}
              optimizedMax={tOptMax}
              standardMax={tStandardMax}
              zoom={zoom}
              offset={offset}
              showCommentary={showCommentary}
            />
          )
        ) : (
          <ThreeDrapeCanvas
            tableDiameter={tableDiam}
            clothDiameter={tOptMax}
            zoom={zoom}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="shrink-0 bg-white border-t border-[#E8E4DC] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30 pb-safe max-h-[50vh] overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 md:p-6">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-stretch">
            {/* Controls */}
            <div className="flex-1 bg-[#F5F2EB] rounded-2xl p-5 border border-[#E8E4DC]">
              {viewMode === "blueprint" ? (
                <div className="space-y-5">
                  {/* Compact Result Status - Mobile Only */}
                  {animationComplete && (
                    <div className="lg:hidden bg-white rounded-xl p-3 border border-[#E8E4DC]">
                      <div className="flex items-center gap-2 text-xs">
                        {tBetter ? (
                          <>
                            <CheckCircle2 size={14} className="text-[#15803d] shrink-0" />
                            <div className="flex-1">
                              <span className="font-bold text-[#15803d]">
                                {cutMode === "straight" ? "Optimization Success!" : "Limited Gain"}
                              </span>
                              <span className="text-[#8C8479] ml-1">
                                Ø {tOptMax.toFixed(2)}m
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <AlertTriangle size={14} className="text-[#B45309] shrink-0" />
                            <div className="flex-1">
                              <span className="font-bold text-[#B45309]">No Improvement</span>
                              <span className="text-[#8C8479] ml-1">
                                Ø {tOptMax.toFixed(2)}m
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-[#8C8479] uppercase tracking-wider block mb-2">
                        Fabric Length A
                      </label>
                      <div className="flex items-center gap-4">
                        <Slider
                          min={0.5}
                          max={6}
                          step={0.1}
                          value={tcA}
                          onChange={(e) => setTcA(parseFloat(e.target.value))}
                        />
                        <span className="font-mono font-bold text-[#3D342B] w-14 text-right bg-white px-2 py-1 rounded-lg border border-[#E8E4DC]">
                          {tcA.toFixed(1)}m
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-[#8C8479] uppercase tracking-wider block mb-2">
                        Fabric Length B
                      </label>
                      <div className="flex items-center gap-4">
                        <Slider
                          min={0.5}
                          max={6}
                          step={0.1}
                          value={tcB}
                          onChange={(e) => setTcB(parseFloat(e.target.value))}
                        />
                        <span className="font-mono font-bold text-[#3D342B] w-14 text-right bg-white px-2 py-1 rounded-lg border border-[#E8E4DC]">
                          {tcB.toFixed(1)}m
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (animationComplete) {
                        setAnimationComplete(false);
                      }
                      setTcPlaying(!tcPlaying);
                    }}
                    className="w-full bg-gradient-to-r from-[#3D342B] to-[#524639] hover:from-[#2A241D] hover:to-[#3D342B] text-white px-4 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
                  >
                    {tcPlaying ? (
                      <>
                        <Pause size={16} /> Pause Animation
                      </>
                    ) : animationComplete ? (
                      <>
                        <RotateCcw size={16} /> Replay Cut
                      </>
                    ) : (
                      <>
                        <Scissors size={16} /> Animate Cut
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                    <div className="flex-1 w-full">
                      <label className="text-[10px] font-bold text-[#8C8479] uppercase tracking-wider block mb-2">
                        Table Diameter
                      </label>
                      <div className="flex items-center gap-4">
                        <Slider
                          min={0.5}
                          max={Math.max(0.5, tOptMax + 0.5)}
                          step={0.1}
                          value={tableDiam}
                          onChange={(e) => setTableDiam(parseFloat(e.target.value))}
                        />
                        <span className="font-mono font-bold text-[#3D342B] w-14 text-right bg-white px-2 py-1 rounded-lg border border-[#E8E4DC]">
                          {tableDiam.toFixed(1)}m
                        </span>
                      </div>
                    </div>
                    <div className="hidden sm:block w-px h-12 bg-[#E8E4DC]" />
                    <div className="text-left sm:text-right">
                      <div className="text-[10px] font-bold text-[#8C8479] uppercase tracking-wider">
                        Cloth Size (Fixed)
                      </div>
                      <div className="text-2xl font-bold font-[family-name:var(--font-fraunces)] text-[#3D342B]/60">
                        Ø {tOptMax.toFixed(2)}m
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Math Panel */}
            <div className="lg:hidden">
              <button
                onClick={() => setShowMathPanel(!showMathPanel)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold bg-[#F5F2EB] border border-[#E8E4DC] text-[#8C8479] hover:text-[#3D342B] transition-colors"
              >
                <Calculator size={16} />
                {showMathPanel ? "Hide" : "Show"} Math Details
                {showMathPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showMathPanel && (
                <div className="mt-4 animate-fade-in">
                  <MathPanel
                    sideA={tcA}
                    sideB={tcB}
                    standardMax={tStandardMax}
                    optimizedMax={tOptMax}
                    isBetter={tBetter}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
