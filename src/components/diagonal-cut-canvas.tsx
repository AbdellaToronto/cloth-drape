"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { SvgDefinitions } from "./svg-definitions";
import { Dimension } from "./dimension";
import { SmartCommentary } from "./smart-commentary";

interface DiagonalCutCanvasProps {
  sideA: number;
  sideB: number;
  isPlaying: boolean;
  onAnimationComplete: () => void;
  optimizedMax: number;
  standardMax: number;
  zoom: number;
  offset: { x: number; y: number };
  showCommentary: boolean;
}

export function DiagonalCutCanvas({
  sideA,
  sideB,
  isPlaying,
  onAnimationComplete,
  optimizedMax,
  standardMax,
  zoom,
  offset,
  showCommentary,
}: DiagonalCutCanvasProps) {
  const longSide = Math.max(sideA, sideB);
  const shortSide = Math.min(sideA, sideB);
  const isVertical = sideB > sideA;

  // Internal animation state
  const piece2Ref = useRef<SVGGElement>(null);
  const progressRef = useRef(0);
  const animationRef = useRef<number | null>(null);

  const [animationPhase, setAnimationPhase] = useState<
    "idle" | "animating" | "complete"
  >("idle");

  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  useEffect(() => {
    if (!isPlaying) return;
    const frame = requestAnimationFrame(() => setAnimationPhase("animating"));
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  // Apply transform
  const applyTransform = useCallback(
    (progress: number) => {
      if (!piece2Ref.current) return;
      const p = easeInOutCubic(progress / 100);

      // Smooth flip effect: Scale Y from 1 to -1
      // And move Y from 0 to -W (to align top edge with top edge)
      // T2 original bottom edge is at y=W. We want it at y=0.
      // So translate Y by -W.

      const scaleY = 1 - 2 * p; // 1 to -1
      // Position correction:
      // When scaled -1, the shape flips around y=0.
      // T2 is (L,0)-(L,W)-(0,W).
      // Flipped T2 (-y): (L,0)-(L,-W)-(0,-W).
      // We want it at (L,0)-(L,-W)-(0,-W)?
      // No, we want to join (L,W)-(0,W) [bottom edge] to (0,0)-(L,0) [top edge].
      // Wait, T2 bottom edge is (0,W)-(L,W).
      // T1 top edge is (0,0)-(L,0).
      // If we flip T2 vertically (scaleY=-1) around center?
      // Let's simply translate T2 up by W.
      // T2 (0,W)-(L,W). Move to (0,0)-(L,0).
      // T2 vertex (L,0) moves to (L,-W).
      // So T2 becomes (L,-W)-(L,0)-(0,0).
      // T1 is (0,0)-(L,0)-(0,W).
      // Combined vertices: (0,W) -> (0,0) -> (L,-W) -> (L,0).
      // This forms a Parallelogram / Arrowhead shape.

      const translateY = -p * shortSide;

      // We need to separate the flip and translate visually
      // Phase 1: Lift & Slide. Phase 2: Flip.
      // Actually, simple translation works for the parallelogram case if we just "unfold".
      // But sticking to the "Triangle" result (Base 2W):
      // We need to Flip T2.

      // Let's use a fixed path for the result to ensure it looks right,
      // and animate the pieces to it.

      const currentY = -p * shortSide;
      const currentScaleY = 1; // Keep it simple: Slide up.
      // If we slide T2 up by W:
      // T2 becomes (L,-W)-(L,0)-(0,0).
      // T1 is (0,0)-(L,0)-(0,W).
      // Union is Triangle (0,W)-(L,0)-(L,-W)? No.
      // (0,W)-(L,0) is diagonal.
      // (L,0)-(L,-W) is vertical side.
      // (L,-W)-(0,0) is diagonal.
      // (0,0)-(0,W) is vertical side.
      // It's a parallelogram!
      // Base = Vertical side W. Height = L.
      // Area = WL.
      // This is the "Bias Join" parallelogram.

      piece2Ref.current.setAttribute("transform", `translate(0, ${currentY})`);
    },
    [shortSide]
  );

  // Reset
  useEffect(() => {
    progressRef.current = 0;
    applyTransform(0);
    const frame = requestAnimationFrame(() => setAnimationPhase("idle"));
    return () => cancelAnimationFrame(frame);
  }, [sideA, sideB, applyTransform]);

  // Animation loop (reused)
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }
    if (progressRef.current >= 100) progressRef.current = 0;
    let lastTime = performance.now();
    const loop = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;
      const increment = (deltaTime / 2500) * 100;
      progressRef.current = Math.min(100, progressRef.current + increment);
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
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, applyTransform, onAnimationComplete]);

  const showResult = animationPhase === "complete";
  const isImprovement = optimizedMax > standardMax + 0.01;
  const resultWidth = 2 * shortSide;
  const resultHeight = longSide;
  const improvementPercent =
    standardMax > 0 ? ((optimizedMax - standardMax) / standardMax) * 100 : 0;

  const diamondCenterX = longSide / 2;
  const diamondCenterY = shortSide / 2;
  const diamondPoints = [
    { x: diamondCenterX, y: diamondCenterY - longSide / 2 },
    { x: diamondCenterX + shortSide, y: diamondCenterY },
    { x: diamondCenterX, y: diamondCenterY + longSide / 2 },
    { x: diamondCenterX - shortSide, y: diamondCenterY },
  ];

  // Result visualization
  // Parallelogram with vertical sides of length W, distance L.
  // Bounding box: width L, height 2W? No.
  // Vertices: (0,0), (0,W), (L,0), (L,-W).
  // Center of circle?
  // Long diagonal is (0,W) to (L,-W)? length sqrt(L^2 + 4W^2).
  // Short diagonal (0,0) to (L,0)? length L.
  // Wait, (0,0)-(L,0) is a side? No, diagonal of T1 is (0,W)-(L,0).
  // Result shape vertices: (0,W) top-left-ish, (0,0) mid-left, (L,0) mid-right, (L,W) bottom-right (before move).
  // After move T2 up by W:
  // T2: (L,-W)-(L,0)-(0,0).
  // T1: (0,0)-(L,0)-(0,W).
  // Union: (0,W)-(L,0)-(L,-W)-(0,0)-(0,W).
  // It's a Parallelogram.
  // Height (vertical) = 2W (from W to -W is 2W? No, 0 to W is W. 0 to -W is W. Total span 2W).
  // Width (horizontal) = L.
  // Max Circle in Parallelogram: min(height_perp, width_perp).
  // Height perpendicular to bases (vertical sides): L.
  // Height perpendicular to sloped sides?
  // Sloped side length D = sqrt(L^2+W^2).
  // Area = L*W.
  // Height_slope = Area / D = LW / sqrt(L^2+W^2).
  // Diameter = min(L, 2 * Height_slope)? No.
  // Max circle = distance between parallel sides.
  // 1. Vertical sides distance: L.
  // 2. Sloped sides distance:
  //    Slope vectors are (L, -W) - (0,0) = (L, -W).
  //    Perpendicular distance?
  //    Height = Area / SideLength = (2W * L) / ?? No.
  //    Base is vertical side = W. Height perp is L. Area = WL.
  //    Other base is sloped side? No.
  //    Let's look at the shape:
  //    (0,W) -- (0,0) : Length W (Vertical)
  //    (0,0) -- (L,-W) : Length sqrt(L^2+W^2)
  //    (L,-W) -- (L,0) : Length W (Vertical)
  //    (L,0) -- (0,W) : Length sqrt(L^2+W^2)
  //    Distance between vertical sides: L.
  //    Distance between sloped sides:
  //    Area = WL.
  //    Side = sqrt(L^2+W^2).
  //    Dist = Area / Side = WL / sqrt(L^2+W^2).
  //    So max diameter = min(L, WL/sqrt(L^2+W^2)).
  //    Wait, distance between parallel sides is the limit.
  //    So Diam = WL / sqrt(L^2+W^2).
  //    For L=4, W=1: 4 / sqrt(17) approx 0.97.
  //    Original was 1.
  //    So this diagonal cut is WORSE.
  //    But that's the educational point! "Diagonal cut usually reduces effective width unless..."

  //    Wait, is there a better diagonal cut?
  //    What if we join the *sloped* sides?
  //    T1 sloped side to T2 sloped side?
  //    T1 hypotenuse length D. T2 hypotenuse length D.
  //    Join them.
  //    Forms a Rectangle L x W again? Yes, if matched perfectly.
  //    Forms a Kite?
  //    If we match them reflected: Kite.
  //    Diagonals of Kite: 2W and L? Or something else.
  //    Kite diagonals are perpendicular.
  //    Area WL.
  //    This usually doesn't give a huge circle.

  //    Let's stick to the Parallelogram (Shift) as the "Diagonal Cut" visualization.
  //    It shows why straight cut is often better (Simple math).

  return (
    <div className="w-full h-full relative">
      {/* Toggleable commentary overlay */}
      {showCommentary && (
        <SmartCommentary
          mode="blueprint"
          isBetter={isImprovement}
          missingLen={0}
          currentLongSide={longSide}
          animationPhase={animationPhase}
          optimizedMax={optimizedMax}
          standardMax={standardMax}
          cutMode="diagonal"
          resultWidth={resultWidth}
          resultHeight={resultHeight}
          improvementPercent={improvementPercent}
        />
      )}
      <svg
        viewBox="-10 -10 20 20"
        className="w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <SvgDefinitions />
        <rect x="-50" y="-50" width="100" height="100" fill="url(#grid)" />
        <g transform={`translate(${offset.x} ${offset.y}) scale(${zoom})`}>
          <g
            transform={`rotate(${isVertical ? -90 : 0}) translate(${
              -longSide / 2
            }, ${-shortSide / 2})`}
          >
            {/* T1 (Top-Left / Upper Triangle) */}
            {/* Vertices: (0,0)-(L,0)-(0,W) */}
            <path
              d={`M 0 0 L ${longSide} 0 L 0 ${shortSide} Z`}
              fill="url(#linen)"
              stroke="#3D342B"
              strokeWidth={0.02 / zoom}
              filter="url(#shadow)"
            />

            {/* T2 (Bottom-Right / Lower Triangle) - Animated */}
            {/* Vertices: (0,W)-(L,W)-(L,0) */}
            <g ref={piece2Ref}>
              <path
                d={`M 0 ${shortSide} L ${longSide} ${shortSide} L ${longSide} 0 Z`}
                fill="url(#linen-dark)"
                stroke="#3D342B"
                strokeWidth={0.02 / zoom}
                filter="url(#shadow)"
              />
            </g>

            {/* Cut Line (Diagonal) */}
            {animationPhase !== "complete" && (
              <line
                x1={0}
                y1={shortSide}
                x2={longSide}
                y2={0}
                stroke="#C2410C"
                strokeWidth={0.03 / zoom}
                strokeDasharray={`${0.1 / zoom} ${0.05 / zoom}`}
                className={
                  animationPhase === "animating" ? "animate-pulse" : ""
                }
              />
            )}

            {/* Dimensions (Idle) */}
            {animationPhase === "idle" && (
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

            {/* Result Circle - inscribed in the parallelogram formed by the two triangles */}
            {showResult && (
              <g className="animate-scale-in">
                {/* Side Labels */}
                {/* Common Diagonal Side */}
                <Dimension
                  x1={0}
                  y1={shortSide}
                  x2={longSide / 2}
                  y2={0}
                  text="D"
                  offset={0.1}
                  zoom={zoom}
                  color="#8C8479"
                />
                {/* Triangle 1 Sides */}
                <Dimension
                  x1={0}
                  y1={0}
                  x2={longSide}
                  y2={0}
                  text="L"
                  offset={-0.15}
                  zoom={zoom}
                  color="#8C8479"
                />
                <Dimension
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={shortSide}
                  text="W"
                  offset={-0.15}
                  zoom={zoom}
                  color="#8C8479"
                />
                
                <circle
                  cx={longSide / 2}
                  cy={0}
                  r={optimizedMax / 2}
                  fill={isImprovement ? "#2E7D32" : "#B45309"}
                  fillOpacity={0.12}
                  stroke={isImprovement ? "#2E7D32" : "#B45309"}
                  strokeWidth={0.04 / zoom}
                />

                <text
                  x={longSide / 2}
                  y={optimizedMax / 2 + 0.35}
                  fontSize={Math.max(0.5 / zoom, 0.2)}
                  fill={isImprovement ? "#2E7D32" : "#B45309"}
                  textAnchor="middle"
                  fontWeight="bold"
                  stroke="#F7F5F0"
                  strokeWidth={0.02 / zoom}
                  paintOrder="stroke"
                >
                  Ø {optimizedMax.toFixed(2)}m
                </text>
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
