"use client";

import { InputHTMLAttributes } from "react";

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  value: number;
  min: number;
  max: number;
}

export function Slider({ value, min, max, className = "", ...props }: SliderProps) {
  // Calculate progress percentage
  const progress = ((value - min) / (max - min)) * 100;

  return (
    <div className="relative flex-1 h-6 flex items-center">
      {/* Track background */}
      <div className="absolute inset-x-0 h-1.5 bg-[#D6CFC4] rounded-full" />
      {/* Filled portion */}
      <div
        className="absolute left-0 h-1.5 bg-[#C2410C] rounded-full transition-all duration-75"
        style={{ width: `${progress}%` }}
      />
      {/* Actual input */}
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        className={`absolute inset-0 w-full appearance-none bg-transparent cursor-pointer z-10 slider-input ${className}`}
        {...props}
      />
    </div>
  );
}
