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
  shift: number; // 0-1: shift fraction along L edge
  optimalShift: number; // 0-1: optimal shift fraction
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
  shift,
  optimalShift,
}: DiagonalCutCanvasProps) {
  const longSide = Math.max(sideA, sideB);
  const shortSide = Math.min(sideA, sideB);
  const isVertical = sideB > sideA;

  // Internal animation state
  const piece2Ref = useRef<SVGGElement>(null);
  const progressRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  const currentShiftRef = useRef(0); // Track animated shift value

  const [animationPhase, setAnimationPhase] = useState<
    "idle" | "joining" | "showingCircle" | "optimizing" | "complete"
  >("idle");
  const [animatedCircleDiameter, setAnimatedCircleDiameter] =
    useState(optimizedMax); // Current circle size

  const easeInOutCubic = useCallback((t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    // Animation always starts from shift=0
    currentShiftRef.current = 0;
    const frame = requestAnimationFrame(() => setAnimationPhase("joining"));
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  // Apply transform - now takes separate join progress and shift amount
  const applyTransform = useCallback(
    (joinProgress: number, shiftAmount: number) => {
      if (!piece2Ref.current) return;
      const p = easeInOutCubic(joinProgress / 100);

      // Stage 1: Move straight UP to join (no horizontal movement)
      const translateY = -p * shortSide;

      // Stage 2+: Add horizontal shift along L edge (independent of join)
      const translateX = shiftAmount * longSide;

      piece2Ref.current.setAttribute(
        "transform",
        `translate(${translateX}, ${translateY})`
      );
    },
    [shortSide, longSide, easeInOutCubic]
  );

  // Calculate inscribed circle diameter for current shift
  const calculateCircleDiameter = useCallback(
    (shiftFraction: number) => {
      // Logic matches calcDiagonalCircle in page.tsx
      const shiftDist = shiftFraction * longSide;
      const horizontalWidth = Math.max(0, longSide + shiftDist);

      const diagLen = Math.sqrt(longSide * longSide + shortSide * shortSide);
      // Negative shift increases this distance
      const diagonalSpacing =
        (shortSide * Math.abs(longSide - shiftDist)) / diagLen;

      return Math.max(0, Math.min(horizontalWidth, diagonalSpacing));
    },
    [longSide, shortSide]
  );

  // Helper to calculate center based on shift
  const calculateCircleCenter = useCallback(
    (shiftVal: number) => {
      const currentS = shiftVal * longSide;
      const cx = (longSide + currentS) / 2;
      const slope = -shortSide / longSide;
      const intercept = shortSide / 2 + (shortSide * currentS) / (2 * longSide);
      const cy = slope * cx + intercept;
      return { cx, cy };
    },
    [longSide, shortSide]
  );

  const [circleCenter, setCircleCenter] = useState(() =>
    calculateCircleCenter(0)
  );

  useEffect(() => {
    setAnimatedCircleDiameter(calculateCircleDiameter(currentShiftRef.current));
    setCircleCenter(calculateCircleCenter(currentShiftRef.current));
  }, [calculateCircleDiameter, calculateCircleCenter]);

  useEffect(() => {
    if (isPlaying) return;
    const frame = requestAnimationFrame(() => {
      currentShiftRef.current = shift;
      applyTransform(100, shift);
      setAnimatedCircleDiameter(calculateCircleDiameter(shift));
      setCircleCenter(calculateCircleCenter(shift));
    });
    return () => cancelAnimationFrame(frame);
  }, [
    shift,
    isPlaying,
    applyTransform,
    calculateCircleDiameter,
    calculateCircleCenter,
  ]);

  // Reset - always start at shift=0 (original position)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      progressRef.current = 0;
      currentShiftRef.current = 0;
      applyTransform(0, 0); // Start with no shift, triangles in original position
      setCircleCenter(calculateCircleCenter(0)); // Reset circle center
      setAnimationPhase("idle");
    });
    return () => cancelAnimationFrame(frame);
  }, [sideA, sideB, applyTransform, calculateCircleCenter]);

  // Multi-stage animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    let stageProgress = 0;
    let lastTime = performance.now();
    let currentStage: "joining" | "showingCircle" | "optimizing" | "complete" =
      "joining";
    let currentShiftValue = 0; // Always start at shift=0 (straight up)

    const loop = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      if (currentStage === "joining") {
        // Stage 1: Move triangle STRAIGHT UP (shift=0) to form basic parallelogram
        const increment = (deltaTime / 1800) * 100; // 1.8s for joining
        stageProgress = Math.min(100, stageProgress + increment);
        applyTransform(stageProgress, 0); // No horizontal shift - straight up!

        if (stageProgress >= 100) {
          // Move to showing circle stage
          currentStage = "showingCircle";
          stageProgress = 0;
          currentShiftRef.current = 0;
          const initialDiameter = calculateCircleDiameter(0);
          requestAnimationFrame(() => {
            setAnimationPhase("showingCircle");
            setAnimatedCircleDiameter(initialDiameter);
            setCircleCenter(calculateCircleCenter(0));
          });
        }
      } else if (currentStage === "showingCircle") {
        // Stage 2: Pause to show initial circle at shift=0
        stageProgress += deltaTime;
        if (stageProgress >= 800) {
          // 800ms pause
          // Move to optimizing stage
          currentStage = "optimizing";
          stageProgress = 0;
          requestAnimationFrame(() => setAnimationPhase("optimizing"));
        }
      } else if (currentStage === "optimizing") {
        // Stage 3: Slide horizontally from shift=0 to optimal shift
        const increment = (deltaTime / 1500) * 100; // 1.5s for optimization
        stageProgress = Math.min(100, stageProgress + increment);

        // Interpolate shift from 0 to optimal
        const p = easeInOutCubic(stageProgress / 100);
        currentShiftValue = optimalShift * p;
        currentShiftRef.current = currentShiftValue;

        // Keep triangles joined (progress=100) while shifting horizontally
        applyTransform(100, currentShiftValue);

        // Update circle size based on current shift
        const currentDiameter = calculateCircleDiameter(currentShiftValue);
        setAnimatedCircleDiameter(currentDiameter);
        setCircleCenter(calculateCircleCenter(currentShiftValue));

        if (stageProgress >= 100) {
          // Animation complete
          currentStage = "complete";
          const finalDiameter = calculateCircleDiameter(optimalShift);
          requestAnimationFrame(() => {
            setAnimationPhase("complete");
            setAnimatedCircleDiameter(finalDiameter);
            setCircleCenter(calculateCircleCenter(optimalShift));
            onAnimationComplete();
          });
          return;
        }
      }

      animationRef.current = requestAnimationFrame(loop);
    };

    animationRef.current = requestAnimationFrame(loop);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [
    isPlaying,
    applyTransform,
    onAnimationComplete,
    optimalShift,
    calculateCircleDiameter,
    calculateCircleCenter,
    easeInOutCubic,
  ]);

  const showResult =
    animationPhase === "showingCircle" ||
    animationPhase === "optimizing" ||
    animationPhase === "complete";
  const isImprovement = optimizedMax > standardMax + 0.01;
  const resultWidth = 2 * shortSide;
  const resultHeight = longSide;
  const improvementPercent =
    standardMax > 0 ? ((optimizedMax - standardMax) / standardMax) * 100 : 0;

  // Map our detailed animation phases to SmartCommentary's simpler phases
  const getCommentaryPhase = (): "idle" | "animating" | "complete" => {
    if (animationPhase === "idle") return "idle";
    if (animationPhase === "complete") return "complete";
    return "animating"; // joining, showingCircle, optimizing all map to "animating"
  };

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
          animationPhase={getCommentaryPhase()}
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
                className={animationPhase === "joining" ? "animate-pulse" : ""}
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
                <circle
                  cx={circleCenter.cx}
                  cy={circleCenter.cy}
                  r={animatedCircleDiameter / 2}
                  fill={isImprovement ? "#2E7D32" : "#B45309"}
                  fillOpacity={0.12}
                  stroke={isImprovement ? "#2E7D32" : "#B45309"}
                  strokeWidth={0.04 / zoom}
                />

                <text
                  x={circleCenter.cx}
                  y={circleCenter.cy + animatedCircleDiameter / 2 + 0.35}
                  fontSize={Math.max(0.5 / zoom, 0.2)}
                  fill={isImprovement ? "#2E7D32" : "#B45309"}
                  textAnchor="middle"
                  fontWeight="bold"
                  stroke="#F7F5F0"
                  strokeWidth={0.02 / zoom}
                  paintOrder="stroke"
                >
                  Ø {animatedCircleDiameter.toFixed(2)}m
                </text>
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
