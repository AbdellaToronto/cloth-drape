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
  Play,
} from "lucide-react";
import { TableclothCanvas } from "@/components/tablecloth-canvas";
import dynamic from "next/dynamic";

// Dynamically import Three.js component to avoid SSR issues
const ThreeDrapeCanvas = dynamic(
  () => import("@/components/three-drape-canvas").then((mod) => mod.ThreeDrapeCanvas),
  { ssr: false, loading: () => <div className="w-full h-full bg-[#F5F2EB] flex items-center justify-center text-[#8C8479]">Loading 3D...</div> }
);

type ViewMode = "blueprint" | "reality";

export default function GeometryGuide() {
  const [viewMode, setViewMode] = useState<ViewMode>("blueprint");
  const [zoom, setZoom] = useState(1.5);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Fabric State
  const [tcA, setTcA] = useState(4);
  const [tcB, setTcB] = useState(1);
  const [tcProgress, setTcProgress] = useState(0);
  const [tcPlaying, setTcPlaying] = useState(false);

  // Table State
  const [tableDiam, setTableDiam] = useState(1.5);

  // Calculations
  const tLong = Math.max(tcA, tcB);
  const tShort = Math.min(tcA, tcB);
  const tStandardMax = Math.max(0, tShort);
  const tOptRaw = Math.min(tLong / 2, tShort * 2);
  const tOptMax = Math.max(0, tOptRaw);
  const tBetter = tOptMax - tStandardMax > 0.01;

  // Reset view when switching modes
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
    setZoom(viewMode === "blueprint" ? 1.5 : 1.2);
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

  // Animation loop
  useEffect(() => {
    let frame: number;
    if (tcPlaying && viewMode === "blueprint") {
      const loop = () => {
        setTcProgress((p) => {
          if (p >= 100) {
            setTcPlaying(false);
            return 100;
          }
          return p + 0.8;
        });
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(frame);
  }, [tcPlaying, viewMode]);

  const handleZoomIn = () => setZoom((z) => Math.min(5, z + 0.2));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, z - 0.2));
  const handleResetView = () => {
    setOffset({ x: 0, y: 0 });
    setZoom(1.5);
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F5F2EB] text-[#3D342B] font-sans overflow-hidden select-none">
      {/* HEADER */}
      <header className="h-16 shrink-0 flex items-center justify-between px-4 md:px-6 bg-white border-b border-[#E8E4DC] z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#C2410C] to-[#EA580C] rounded-xl flex items-center justify-center shadow-sm">
            <BookOpen className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold tracking-tight text-lg font-[family-name:var(--font-fraunces)] leading-none">
              Geometry Guide
            </h1>
            <p className="text-[10px] text-[#8C8479] font-bold tracking-widest uppercase">
              The Tablecloth Problem
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-[#F5F2EB] p-1 rounded-xl border border-[#E8E4DC]">
          <button
            onClick={() => setViewMode("blueprint")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all duration-200 ${
              viewMode === "blueprint"
                ? "bg-white shadow-sm text-[#C2410C]"
                : "text-[#8C8479] hover:text-[#3D342B]"
            }`}
          >
            <PenTool size={14} /> Cut
          </button>
          <button
            onClick={() => {
              setViewMode("reality");
              setTableDiam(Math.min(tOptMax, 1.5));
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all duration-200 ${
              viewMode === "reality"
                ? "bg-white shadow-sm text-[#C2410C]"
                : "text-[#8C8479] hover:text-[#3D342B]"
            }`}
          >
            <Monitor size={14} /> Drape
          </button>
        </div>
      </header>

      {/* CANVAS */}
      <main
        className="flex-1 relative overflow-hidden min-h-0 touch-none bg-[#F5F2EB]"
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={handleEnd}
      >
        {/* Zoom Controls */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-sm shadow-lg border border-[#E8E4DC] rounded-xl p-2">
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
        </div>

        {viewMode === "blueprint" ? (
          <TableclothCanvas
            sideA={tcA}
            sideB={tcB}
            progress={tcProgress}
            isBetter={tBetter}
            optimizedMax={tOptMax}
            standardMax={tStandardMax}
            zoom={zoom}
            offset={offset}
          />
        ) : (
          <ThreeDrapeCanvas
            tableDiameter={tableDiam}
            clothDiameter={tOptMax}
            zoom={zoom}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="shrink-0 bg-white border-t border-[#E8E4DC] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30 pb-safe">
        <div className="max-w-5xl mx-auto p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-6 items-end">
            {/* Controls */}
            <div className="flex-1 w-full bg-[#F5F2EB] rounded-2xl p-5 border border-[#E8E4DC]">
              {viewMode === "blueprint" ? (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-[#8C8479] uppercase tracking-wider block mb-2">
                        Fabric Length A
                      </label>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min="0.5"
                          max="6"
                          step="0.1"
                          value={tcA}
                          onChange={(e) => {
                            setTcA(parseFloat(e.target.value));
                            setTcProgress(0);
                          }}
                          className="flex-1 h-2"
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
                        <input
                          type="range"
                          min="0.5"
                          max="6"
                          step="0.1"
                          value={tcB}
                          onChange={(e) => {
                            setTcB(parseFloat(e.target.value));
                            setTcProgress(0);
                          }}
                          className="flex-1 h-2"
                        />
                        <span className="font-mono font-bold text-[#3D342B] w-14 text-right bg-white px-2 py-1 rounded-lg border border-[#E8E4DC]">
                          {tcB.toFixed(1)}m
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (tcProgress >= 100) setTcProgress(0);
                      setTcPlaying(!tcPlaying);
                    }}
                    className="w-full bg-gradient-to-r from-[#3D342B] to-[#524639] hover:from-[#2A241D] hover:to-[#3D342B] text-white px-4 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-[0.98]"
                  >
                    {tcPlaying ? (
                      <>
                        <Pause size={16} /> Pause Animation
                      </>
                    ) : tcProgress > 99 ? (
                      <>
                        <RotateCcw size={16} /> Replay Cut
                      </>
                    ) : (
                      <>
                        {tcProgress > 0 ? <Play size={16} /> : <Scissors size={16} />}
                        {tcProgress > 0 ? "Resume" : "Animate Cut"}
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
                        <input
                          type="range"
                          min="0.5"
                          max={Math.max(0.5, tOptMax + 0.5)}
                          step="0.1"
                          value={tableDiam}
                          onChange={(e) => setTableDiam(parseFloat(e.target.value))}
                          className="flex-1 h-2"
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
          </div>
        </div>
      </footer>
    </div>
  );
}
