"use client";

import React, { useEffect, useState } from "react";

interface HealthBarProps {
  score: number; // 0-100
  animated?: boolean;
  showLabel?: boolean;
}

function getHealthColor(score: number): string {
  if (score >= 80) return "#10b981";
  if (score >= 60) return "#06b6d4";
  if (score >= 40) return "#f59e0b";
  if (score >= 20) return "#f97316";
  return "#ef4444";
}

export default function HealthBar({ score, animated = true, showLabel = true }: HealthBarProps) {
  const [width, setWidth] = useState(0);
  const color = getHealthColor(score);

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setWidth(score), 300);
      return () => clearTimeout(timer);
    }
    setWidth(score);
  }, [score, animated]);

  return (
    <div className="health-bar-container">
      {showLabel && (
        <div className="health-bar-header">
          <span className="health-bar-label">Health Score</span>
          <span className="health-bar-value" style={{ color }}>
            {score}/100
          </span>
        </div>
      )}
      <div className="health-bar-track">
        <div
          className="health-bar-fill"
          style={{
            width: `${width}%`,
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}55`,
          }}
        />
      </div>
    </div>
  );
}
