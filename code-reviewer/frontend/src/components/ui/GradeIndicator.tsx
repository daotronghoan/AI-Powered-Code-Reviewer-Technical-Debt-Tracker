"use client";

import React, { useEffect, useState } from "react";
import { Grade, GRADE_CONFIG } from "@/lib/types";

interface GradeIndicatorProps {
  grade: Grade;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

const SIZES = {
  sm: { width: 80, strokeWidth: 6, fontSize: "1.5rem", labelSize: "0.625rem" },
  md: { width: 120, strokeWidth: 8, fontSize: "2.5rem", labelSize: "0.75rem" },
  lg: { width: 180, strokeWidth: 10, fontSize: "3.5rem", labelSize: "0.875rem" },
};

export default function GradeIndicator({
  grade,
  size = "md",
  animated = true,
}: GradeIndicatorProps) {
  const [progress, setProgress] = useState(0);
  const config = GRADE_CONFIG[grade];
  const sizeConfig = SIZES[size];
  const radius = (sizeConfig.width - sizeConfig.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const gradePercent: Record<Grade, number> = {
    A: 95, B: 78, C: 60, D: 40, F: 20,
  };

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setProgress(gradePercent[grade]), 200);
      return () => clearTimeout(timer);
    }
    setProgress(gradePercent[grade]);
  }, [grade, animated]);

  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="grade-indicator" style={{ width: sizeConfig.width, height: sizeConfig.width }}>
      <svg width={sizeConfig.width} height={sizeConfig.width} className="grade-indicator-svg">
        {/* Background circle */}
        <circle
          cx={sizeConfig.width / 2}
          cy={sizeConfig.width / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={sizeConfig.strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={sizeConfig.width / 2}
          cy={sizeConfig.width / 2}
          r={radius}
          fill="none"
          stroke={config.color}
          strokeWidth={sizeConfig.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="grade-indicator-progress"
          style={{
            filter: `drop-shadow(0 0 8px ${config.color}66)`,
          }}
        />
      </svg>
      <div className="grade-indicator-label">
        <span style={{ fontSize: sizeConfig.fontSize, color: config.color, fontWeight: 800 }}>
          {grade}
        </span>
        <span style={{ fontSize: sizeConfig.labelSize, color: "var(--text-muted)", marginTop: 2 }}>
          {config.label}
        </span>
      </div>
    </div>
  );
}
