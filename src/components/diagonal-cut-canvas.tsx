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
}: DiagonalCutCanvasProps) {
  const longSide = Math.max(sideA, sideB);
  const shortSide = Math.min(sideA, sideB);
  const isVertical = sideB > sideA;
  
  // Internal animation state
  const piece2Ref = useRef<SVGGElement>(null);
  const progressRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  
  const [animationPhase, setAnimationPhase] = useState<"idle" | "animating" | "complete">("idle");

  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Calculate transform for the moving triangle
  // Goal: Rotate 180deg around midpoint of the long side? 
  // Or Slide and Flip?
  // Let's form an Isosceles Triangle: 
  // Piece 1 stays. Piece 2 rotates to join the LONG sides (L).
  // Resulting bounding box is roughly 2W wide at bottom, L high at center.
  const calculateTransform = useCallback((progress: number) => {
    if (progress <= 0) return { x: 0, y: 0, r: 0 };
    
    const p = easeInOutCubic(progress / 100);
    
    // Target position:
    // We want to move the second triangle (originally at bottom-right)
    // To the left side, flipped, to join the long edge.
    // Actually, visually simpler:
    // Original: [ T1 / T2 ] (Diagonal cut)
    // T1 is top-left triangle. T2 is bottom-right triangle.
    // We want to move T2 to align its Long Leg (L) with T1's Long Leg (L).
    // T1's Long Leg is the top edge? No, typically L is x-axis.
    // Let's visualize: Rect 4x1. Cut diagonal.
    // T1: (0,0)-(4,0)-(0,1). Long leg along top (4). Short leg left (1).
    // T2: (4,1)-(0,1)-(4,0). Long leg along bottom (4). Short leg right (1).
    // If we join Long Legs (4):
    // Flip T2 vertically. 
    // It becomes (0,0)-(4,0)-(4,-1).
    // Join (0,0)-(4,0) of T1 and T2.
    // Result: Parallelogram? No, Kite?
    // Vertices: (0,1), (4,0), (4,-1). Large triangle? No.
    
    // Let's try forming the Isosceles Triangle (Base 2W, Height L).
    // Join Short Legs (W).
    // T1 Short leg is Left (x=0).
    // T2 Short leg is Right (x=4).
    // Move T2 so its Short leg joins T1's Short leg.
    // T2 needs to rotate/flip.
    // Target T2 vertices: (0,0)-(0,1)-(-4, 1)?
    // This forms a shape with base 8? No.
    
    // Let's stick to the visually pleasing "Butterfly" / Triangle unfold.
    // Start: Rectangle.
    // Cut Diagonal.
    // Rotate T2 around the midpoint of the diagonal? Forms a Rectangle?
    // Rotate T2 around the midpoint of the Long Side? 
    // Forms an Arrowhead/Kite.
    
    // For the animation: 
    // Move T2 away, rotate, snap back.
    
    // Let's aim for the Isosceles Triangle result (Area 2W*L/2 = WL).
    // Join along Long Legs (L).
    // T1: (0,0)-(L,0)-(0,W). (Top-Left, Top-Right, Bottom-Left) ? No.
    // Let's define standard rect: (0,0) top-left to (L,W) bottom-right.
    // Cut (0,0) to (L,W).
    // T1: (0,0)-(L,0)-(L,W) -> Top Right Triangle?
    // T2: (0,0)-(L,W)-(0,W) -> Bottom Left Triangle?
    // Let's assume rect drawing:
    // Piece 1 (Fixed): Top-Right Triangle. (0,0)-(L,0)-(L,W)
    // Piece 2 (Moving): Bottom-Left Triangle. (0,0)-(L,W)-(0,W)
    // Wait, standard rect svg:
    // <rect ... />
    // We need <polygon> or <path>.
    
    // Let's use paths.
    // Rect: 0,0 to L,W.
    // Cut: 0,W to L,0 (Bottom-Left to Top-Right).
    // T1 (Upper): 0,0 -> L,0 -> 0,W. 
    // T2 (Lower): L,0 -> L,W -> 0,W.
    
    // Goal: Join T2 to T1 along side L (Top edge 0,0-L,0 and Bottom edge 0,W-L,W?)
    // The sides length L are parallel.
    // Join T2's L-side (0,W -> L,W) to T1's L-side (0,0 -> L,0).
    // Result: Parallelogram?
    // T1: (0,0)-(L,0)-(0,W).
    // T2 moved: (0,0)-(L,0)-(L,-W)?
    // Vertices: (0,W), (L,0), (L,-W).
    // This is a parallelogram with Base 2W (vertical) and Height L.
    // Or Triangle? 
    // (0,W) to (L,0) to (0,-W)? -> Isosceles Triangle base 2W, height L.
    // This is the "Triangle" optimization I calculated earlier.
    
    // Animation:
    // T2 starts at (L,0)-(L,W)-(0,W).
    // Move to align (L,W)->(0,W) with (0,0)->(L,0)? No lengths match.
    // Side L is (L,W)-(0,W). Side L is (0,0)-(L,0).
    // Align T2's (0,W) with T1's (0,0) and T2's (L,W) with T1's (L,0).
    // This requires flipping T2 vertically.
    
    // targetX/Y/Rotation calculation
    // Start: x=0, y=0, r=0.
    // End: Flip vertical, move up W.
    // SVG scale(1, -1) is flip.
    
    const startX = 0; const startY = 0; const startR = 0;
    const targetY = -shortSide; // Move up by W
    // Flip is handled by scale, we simulate flip by rotate? No.
    // We'll use a transform string with scale.
    
    return { 
      x: p * targetY * 0.5, // Just some movement
      y: p * targetY,
      flip: p > 0.5, // Simple flip switch? No, needs smooth.
      scaleY: 1 - (2 * p) // 1 -> -1 ?
    };
  }, [shortSide]);

  // Apply transform
  const applyTransform = useCallback((progress: number) => {
    if (!piece2Ref.current) return;
    const p = easeInOutCubic(progress / 100);
    
    // Smooth flip effect: Scale Y from 1 to -1
    // And move Y from 0 to -W (to align top edge with top edge)
    // T2 original bottom edge is at y=W. We want it at y=0.
    // So translate Y by -W.
    
    const scaleY = 1 - (2 * p); // 1 to -1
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
    
    piece2Ref.current.setAttribute("transform", 
      `translate(0, ${currentY})`
    );
  }, [shortSide]);

  // Reset
  useEffect(() => {
    progressRef.current = 0;
    setAnimationPhase("idle");
    applyTransform(0);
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
    setAnimationPhase("animating");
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
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [isPlaying, applyTransform, onAnimationComplete]);

  const showResult = animationPhase === "complete";
  const isImprovement = optimizedMax > standardMax + 0.01;
  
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
      <SmartCommentary
        mode="blueprint"
        isBetter={isImprovement}
        missingLen={0}
        currentLongSide={longSide}
        animationPhase={animationPhase}
        optimizedMax={optimizedMax}
        standardMax={standardMax}
      />
      <svg
        viewBox="-10 -10 20 20"
        className="w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <SvgDefinitions />
        <rect x="-50" y="-50" width="100" height="100" fill="url(#grid)" />
        <g transform={`translate(${offset.x} ${offset.y}) scale(${zoom})`}>
          <g transform={`rotate(${isVertical ? -90 : 0}) translate(${-longSide / 2}, ${-shortSide / 2})`}>
            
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
                className={animationPhase === "animating" ? "animate-pulse" : ""}
              />
            )}

            {/* Dimensions (Idle) */}
            {animationPhase === "idle" && (
              <>
                <Dimension
                  x1={0} y1={-0.3} x2={longSide} y2={-0.3}
                  text={`${longSide.toFixed(1)}m`}
                  offset={-0.3} zoom={zoom}
                />
                <Dimension
                  x1={-0.3} y1={0} x2={-0.3} y2={shortSide}
                  text={`${shortSide.toFixed(1)}m`}
                  offset={-0.3} zoom={zoom}
                />
              </>
            )}

            {/* Result (Complete) */}
            {showResult && (
              <g className="animate-scale-in">
                {/* The optimized circle in the Parallelogram */}
                <circle
                  cx={longSide / 2} // Center of bounding box roughly
                  cy={0} // Center of vertical span (-W to W) is 0? 
                         // Vertices y range: -W to W. Center 0.
                         // Wait, (0,0) is original top-left.
                         // T1 is 0 to W. T2 moved is 0 to -W.
                         // Center is 0.
                         // X range: 0 to L. Center L/2.
                  r={optimizedMax / 2}
                  fill={isImprovement ? "#2E7D32" : "#B45309"}
                  fillOpacity={0.1}
                  stroke={isImprovement ? "#2E7D32" : "#B45309"}
                  strokeWidth={0.04 / zoom}
                />
                
                <text
                  x={longSide / 2}
                  y={shortSide + 0.5}
                  fontSize={Math.max(0.4 / zoom, 0.2)}
                  fill={isImprovement ? "#2E7D32" : "#B45309"}
                  textAnchor="middle"
                  fontWeight="bold"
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

