"use client";

import { SvgDefinitions } from "./svg-definitions";
import { Dimension } from "./dimension";
import { SmartCommentary } from "./smart-commentary";

interface TableclothCanvasProps {
  sideA: number;
  sideB: number;
  progress: number;
  isBetter: boolean;
  optimizedMax: number;
  standardMax: number;
  zoom: number;
  offset: { x: number; y: number };
}

export function TableclothCanvas({
  sideA,
  sideB,
  progress,
  isBetter,
  optimizedMax,
  standardMax,
  zoom,
  offset,
}: TableclothCanvasProps) {
  const longSide = Math.max(sideA, sideB);
  const shortSide = Math.min(sideA, sideB);
  const isVertical = sideB > sideA;
  const missingLen = shortSide * 2 - longSide;

  const getPiece2Transform = () => {
    if (progress <= 0) return `translate(0, 0)`;
    if (progress <= 20) return `translate(${(progress / 20) * 0.2}, ${(progress / 20) * 0.2})`;
    if (progress <= 60) {
      const p = (progress - 20) / 40;
      const startX = 0.2;
      const startY = 0.2;
      const targetX = -longSide / 2;
      const targetY = shortSide;
      return `translate(${startX + (targetX - startX) * p}, ${startY + (targetY - startY) * p})`;
    }
    return `translate(${-longSide / 2}, ${shortSide})`;
  };

  return (
    <div className="w-full h-full relative">
      <SmartCommentary
        mode="blueprint"
        isBetter={isBetter}
        missingLen={Math.max(0, missingLen)}
        currentLongSide={longSide}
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
            {progress > 5 && progress < 95 && (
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
            {/* Fabric Piece 2 */}
            <g
              transform={getPiece2Transform()}
              style={{ transition: progress > 20 ? "transform 0.05s ease-out" : "none" }}
            >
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
            {progress < 10 && (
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
            {/* Not Optimizable Visualization */}
            {!isBetter && (
              <g>
                <rect
                  x={longSide}
                  y="0"
                  width={missingLen}
                  height={shortSide}
                  fill="#B45309"
                  fillOpacity="0.08"
                  stroke="#B45309"
                  strokeWidth={0.02 / zoom}
                  strokeDasharray={0.1 / zoom}
                />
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
            {/* Optimized Result */}
            {isBetter && progress > 90 && (
              <g className="animate-scale-in">
                <circle
                  cx={longSide / 4}
                  cy={shortSide}
                  r={optimizedMax / 2}
                  fill="#2E7D32"
                  fillOpacity="0.1"
                  stroke="#2E7D32"
                  strokeWidth={0.04 / zoom}
                />
                <Dimension
                  x1={0}
                  y1={shortSide * 2.1}
                  x2={longSide / 2}
                  y2={shortSide * 2.1}
                  text={`New L: ${(longSide / 2).toFixed(2)}m`}
                  offset={0}
                  zoom={zoom}
                />
                <Dimension
                  x1={-0.5}
                  y1={0}
                  x2={-0.5}
                  y2={shortSide * 2}
                  text={`New W: ${(shortSide * 2).toFixed(2)}m`}
                  offset={0}
                  zoom={zoom}
                />
                <text
                  x={longSide / 4}
                  y={shortSide}
                  dy={0.05 / zoom}
                  fontSize={0.4 / zoom}
                  fill="#2E7D32"
                  textAnchor="middle"
                  fontWeight="bold"
                  stroke="#F7F5F0"
                  strokeWidth={0.01 / zoom}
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

