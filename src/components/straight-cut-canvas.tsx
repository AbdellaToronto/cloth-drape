"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { SvgDefinitions } from "./svg-definitions";
import { Dimension } from "./dimension";
import { SmartCommentary } from "./smart-commentary";

interface StraightCutCanvasProps {
  sideA: number;
  sideB: number;
  isPlaying: boolean;
  onAnimationComplete: () => void;
  isBetter: boolean;
  optimizedMax: number;
  standardMax: number;
  zoom: number;
  offset: { x: number; y: number };
  showCommentary: boolean;
}

export function StraightCutCanvas({
  sideA,
  sideB,
  isPlaying,
  onAnimationComplete,
  isBetter,
  optimizedMax,
  standardMax,
  zoom,
  offset,
  showCommentary,
}: StraightCutCanvasProps) {
  const longSide = Math.max(sideA, sideB);
  const shortSide = Math.min(sideA, sideB);
  const isVertical = sideB > sideA;
  const missingLen = shortSide * 2 - longSide;

  // Internal animation state managed via refs for smooth animation
  const piece2Ref = useRef<SVGGElement>(null);
  const progressRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  
  // Only use React state for UI elements that need to show/hide
  const [animationPhase, setAnimationPhase] = useState<"idle" | "animating" | "complete">("idle");

  // Easing function for smooth animation
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Calculate transform based on progress
  const calculateTransform = useCallback((progress: number) => {
    if (progress <= 0) return { x: 0, y: 0 };
    
    // Phase 1: Lift (0-15%)
    if (progress <= 15) {
      const p = easeInOutCubic(progress / 15);
      return { x: p * 0.15, y: p * 0.15 };
    }
    
    // Phase 2: Move to target (15-100%)
    const p = easeInOutCubic((progress - 15) / 85);
    const startX = 0.15;
    const startY = 0.15;
    const targetX = -longSide / 2;
    const targetY = shortSide;
    return {
      x: startX + (targetX - startX) * p,
      y: startY + (targetY - startY) * p,
    };
  }, [longSide, shortSide]);

  // Apply transform directly to DOM (no React re-render)
  const applyTransform = useCallback((progress: number) => {
    if (!piece2Ref.current) return;
    const { x, y } = calculateTransform(progress);
    piece2Ref.current.setAttribute("transform", `translate(${x}, ${y})`);
  }, [calculateTransform]);

  // Reset animation when dimensions change
  useEffect(() => {
    progressRef.current = 0;
    setAnimationPhase("idle");
    applyTransform(0);
  }, [sideA, sideB, applyTransform]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    // Starting animation
    if (progressRef.current >= 100) {
      progressRef.current = 0;
    }
    setAnimationPhase("animating");
    
    let lastTime = performance.now();
    
    const loop = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      
      // Complete in ~2.5 seconds
      const increment = (deltaTime / 2500) * 100;
      progressRef.current = Math.min(100, progressRef.current + increment);
      
      // Apply transform directly to DOM
      applyTransform(progressRef.current);
      
      if (progressRef.current >= 100) {
        setAnimationPhase("complete");
        onAnimationComplete();
        return;
      }
      
      animationRef.current = requestAnimationFrame(loop);
    };
    
    animationRef.current = requestAnimationFrame(loop);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, applyTransform, onAnimationComplete]);

  const showDimensions = animationPhase === "idle";
  const showCutLine = animationPhase === "animating";
  const showResult = animationPhase === "complete";

  // Colors based on whether optimization helped
  const resultColor = isBetter ? "#2E7D32" : "#B45309";
  const resultBgOpacity = isBetter ? 0.1 : 0.05;

  const resultWidth = longSide / 2;
  const resultHeight = shortSide * 2;
  const improvementPercent =
    standardMax > 0 ? ((optimizedMax - standardMax) / standardMax) * 100 : 0;

  return (
    <div className="w-full h-full relative">
      {/* Toggleable commentary overlay (hidden on mobile by default) */}
      {showCommentary && (
        <div className="hidden lg:block">
          <SmartCommentary
            mode="blueprint"
            isBetter={isBetter}
            missingLen={Math.max(0, missingLen)}
            currentLongSide={longSide}
            animationPhase={animationPhase}
            optimizedMax={optimizedMax}
            standardMax={standardMax}
            cutMode="straight"
            resultWidth={resultWidth}
            resultHeight={resultHeight}
            improvementPercent={improvementPercent}
          />
        </div>
      )}
      <svg
        viewBox="-10 -10 20 20"
        className="w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <SvgDefinitions />
        <rect x="-50" y="-50" width="100" height="100" fill="url(#grid)" />
        <g transform={`translate(${offset.x} ${offset.y}) scale(${zoom})`}>
          <g transform={`rotate(${isVertical ? -90 : 0}) translate(${-longSide / 2}, ${-shortSide / 2})`}>
            {/* Fabric Piece 1 */}
            <rect
              x="0"
              y="0"
              width={longSide / 2}
              height={shortSide}
              fill="url(#linen)"
              stroke="#3D342B"
              strokeWidth={0.02 / zoom}
              filter="url(#shadow)"
            />
            {/* Cut Line */}
            {showCutLine && (
              <line
                x1={longSide / 2}
                y1={0}
                x2={longSide / 2}
                y2={shortSide}
                stroke="#C2410C"
                strokeWidth={0.03 / zoom}
                strokeDasharray={`${0.1 / zoom} ${0.05 / zoom}`}
                className="animate-pulse"
              />
            )}
            {/* Fabric Piece 2 - transform applied via ref */}
            <g ref={piece2Ref}>
              <rect
                x={longSide / 2}
                y="0"
                width={longSide / 2}
                height={shortSide}
                fill="url(#linen-dark)"
                stroke="#3D342B"
                strokeWidth={0.02 / zoom}
                filter="url(#shadow)"
              />
            </g>
            {/* Initial Dimensions */}
            {showDimensions && (
              <>
                <Dimension
                  x1={0}
                  y1={-0.3}
                  x2={longSide}
                  y2={-0.3}
                  text={`${longSide.toFixed(1)}m`}
                  offset={-0.3}
                  zoom={zoom}
                />
                <Dimension
                  x1={-0.3}
                  y1={0}
                  x2={-0.3}
                  y2={shortSide}
                  text={`${shortSide.toFixed(1)}m`}
                  offset={-0.3}
                  zoom={zoom}
                />
              </>
            )}
            {/* Not Optimizable Warning - shown in idle state */}
            {!isBetter && animationPhase === "idle" && (
              <g>
                <rect
                  x={longSide}
                  y="0"
                  width={Math.max(0.01, missingLen)}
                  height={shortSide}
                  fill="#B45309"
                  fillOpacity="0.08"
                  stroke="#B45309"
                  strokeWidth={0.02 / zoom}
                  strokeDasharray={0.1 / zoom}
                />
                {missingLen > 0.05 && (
                  <Dimension
                    x1={longSide}
                    y1={shortSide / 2}
                    x2={shortSide * 2}
                    y2={shortSide / 2}
                    text={`NEED ${missingLen.toFixed(2)}m`}
                    offset={0}
                    zoom={zoom}
                    color="#B45309"
                  />
                )}
                {/* Standard circle indicator */}
                <circle
                  cx={longSide / 2}
                  cy={shortSide / 2}
                  r={standardMax / 2}
                  fill="none"
                  stroke="#2E7D32"
                  strokeWidth={0.03 / zoom}
                  strokeDasharray={0.1 / zoom}
                  opacity="0.5"
                />
              </g>
            )}
            {/* Result Circle - always show after animation completes */}
            {showResult && (
              <g className="animate-scale-in">
                {/* The optimized circle */}
                <circle
                  cx={longSide / 4}
                  cy={shortSide}
                  r={optimizedMax / 2}
                  fill={resultColor}
                  fillOpacity={resultBgOpacity}
                  stroke={resultColor}
                  strokeWidth={0.04 / zoom}
                />
                {/* If not better, also show the original circle for comparison */}
                {!isBetter && (
                  <circle
                    cx={longSide / 4}
                    cy={shortSide}
                    r={standardMax / 2}
                    fill="none"
                    stroke="#2E7D32"
                    strokeWidth={0.02 / zoom}
                    strokeDasharray={0.08 / zoom}
                    opacity="0.6"
                  />
                )}
                {/* New dimensions */}
                <Dimension
                  x1={0}
                  y1={shortSide * 2.1}
                  x2={longSide / 2}
                  y2={shortSide * 2.1}
                  text={`New L: ${(longSide / 2).toFixed(2)}m`}
                  offset={0}
                  zoom={zoom}
                  color={resultColor}
                />
                <Dimension
                  x1={-0.5}
                  y1={0}
                  x2={-0.5}
                  y2={shortSide * 2}
                  text={`New W: ${(shortSide * 2).toFixed(2)}m`}
                  offset={0}
                  zoom={zoom}
                  color={resultColor}
                />
                {/* Circle diameter label */}
                <text
                  x={longSide / 4}
                  y={shortSide}
                  dy={0.05 / zoom}
                  fontSize={Math.max(0.5 / zoom, 0.2)}
                  fill={resultColor}
                  textAnchor="middle"
                  fontWeight="bold"
                  stroke="#F7F5F0"
                  strokeWidth={0.02 / zoom}
                  paintOrder="stroke"
                >
                  Ø {optimizedMax.toFixed(2)}m
                </text>
                {/* Show "No improvement" label if not better */}
                {!isBetter && (
                  <text
                    x={longSide / 4}
                    y={shortSide + optimizedMax / 2 + 0.4}
                    fontSize={Math.max(0.35 / zoom, 0.15)}
                    fill="#B45309"
                    textAnchor="middle"
                    fontWeight="bold"
                    stroke="#F7F5F0"
                    strokeWidth={0.01 / zoom}
                    paintOrder="stroke"
                  >
                    Same as original!
                  </text>
                )}
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
