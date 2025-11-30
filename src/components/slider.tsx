"use client";

import { InputHTMLAttributes } from "react";

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  value: number;
  min: number;
  max: number;
}

export function Slider({ value, min, max, className = "", style, ...props }: SliderProps) {
  // Calculate progress percentage
  const progress = ((value - min) / (max - min)) * 100;

  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      className={`flex-1 h-2 ${className}`}
      style={{
        ...style,
        // @ts-expect-error CSS custom property
        "--range-progress": `${progress}%`,
      }}
      {...props}
    />
  );
}

