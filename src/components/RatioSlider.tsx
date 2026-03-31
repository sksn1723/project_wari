"use client";

import { RATIO_STEPS, RatioStepIndex } from "@/types";

interface Props {
  value: RatioStepIndex;
  onChange: (step: RatioStepIndex) => void;
  disabled?: boolean;
}

export default function RatioSlider({ value, onChange, disabled }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <input
        type="range"
        min={0}
        max={4}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) as RatioStepIndex)}
        disabled={disabled}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-600 [&::-webkit-slider-thumb]:shadow-md"
      />
      <div className="flex justify-between px-0.5">
        {RATIO_STEPS.map((step, i) => (
          <span
            key={i}
            className={`text-[10px] leading-tight transition-colors ${
              i === value
                ? "font-bold text-indigo-600"
                : "text-gray-400"
            }`}
          >
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
}
