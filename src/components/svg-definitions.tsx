"use client";

export function SvgDefinitions() {
  return (
    <defs>
      <pattern id="linen" width="0.04" height="0.04" patternUnits="userSpaceOnUse">
        <rect width="0.04" height="0.04" fill="#E8E4DC" />
        <circle cx="0.02" cy="0.02" r="0.005" fill="#D6CFC4" />
      </pattern>
      <pattern id="linen-dark" width="0.04" height="0.04" patternUnits="userSpaceOnUse">
        <rect width="0.04" height="0.04" fill="#D6CFC4" />
        <circle cx="0.02" cy="0.02" r="0.005" fill="#BDB5A8" />
      </pattern>
      <pattern id="grid" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
        <path d="M 0.5 0 L 0 0 0 0.5" fill="none" stroke="#E5E2D9" strokeWidth="0.02" />
      </pattern>
      <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx="0.02" dy="0.02" stdDeviation="0.03" floodColor="#3D342B" floodOpacity="0.15" />
      </filter>
      <marker id="arrow-start" markerWidth="4" markerHeight="4" refX="0" refY="2" orient="auto">
        <path d="M4,0 L0,2 L4,4 z" fill="#3D342B" />
      </marker>
      <marker id="arrow-end" markerWidth="4" markerHeight="4" refX="4" refY="2" orient="auto">
        <path d="M0,0 L4,2 L0,4 z" fill="#3D342B" />
      </marker>
    </defs>
  );
}

