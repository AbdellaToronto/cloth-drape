"use client";

interface DimensionProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  text: string;
  offset?: number;
  zoom: number;
  color?: string;
}

export function Dimension({
  x1,
  y1,
  x2,
  y2,
  text,
  offset = 0.3,
  zoom,
  color = "#3D342B",
}: DimensionProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  
  // Guard against division by zero
  if (len < 0.001) return null;
  
  const nx = (-dy / len) * offset;
  const ny = (dx / len) * offset;

  const mx = (x1 + x2) / 2 + nx;
  const my = (y1 + y2) / 2 + ny;

  // Increased base size for better legibility
  const baseSize = 0.5;
  const fontSize = Math.max(baseSize / zoom, 0.15); // Ensure minimum readable size

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x1 + nx * 1.1}
        y2={y1 + ny * 1.1}
        stroke={color}
        strokeWidth={0.01 / zoom}
        opacity="0.3"
      />
      <line
        x1={x2}
        y1={y2}
        x2={x2 + nx * 1.1}
        y2={y2 + ny * 1.1}
        stroke={color}
        strokeWidth={0.01 / zoom}
        opacity="0.3"
      />
      <line
        x1={x1 + nx}
        y1={y1 + ny}
        x2={x2 + nx}
        y2={y2 + ny}
        stroke={color}
        strokeWidth={0.015 / zoom}
        markerStart="url(#arrow-start)"
        markerEnd="url(#arrow-end)"
      />
      <rect
        x={mx - text.length * fontSize * 0.35}
        y={my - fontSize * 0.6}
        width={text.length * fontSize * 0.7}
        height={fontSize * 1.2}
        fill="#F7F5F0"
        rx={fontSize / 4}
        stroke={color}
        strokeWidth={0.005 / zoom}
      />
      <text
        x={mx}
        y={my}
        dy={fontSize * 0.35}
        textAnchor="middle"
        fontSize={fontSize}
        fill={color}
        fontWeight="bold"
        fontFamily="monospace"
      >
        {text}
      </text>
    </g>
  );
}

