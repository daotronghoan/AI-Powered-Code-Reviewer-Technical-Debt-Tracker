"use client";

import React from "react";
import { Severity, IssueType, SEVERITY_CONFIG, ISSUE_TYPE_LABELS } from "@/lib/types";

interface BadgeProps {
  type: "severity" | "issueType";
  value: Severity | IssueType;
  className?: string;
}

export default function Badge({ type, value, className = "" }: BadgeProps) {
  if (type === "severity") {
    const config = SEVERITY_CONFIG[value as Severity];
    return (
      <span
        className={`badge ${className}`}
        style={{
          color: config.color,
          backgroundColor: config.bg,
          borderColor: `${config.color}33`,
        }}
      >
        <span className="badge-dot" style={{ backgroundColor: config.color }} />
        {value.charAt(0).toUpperCase() + value.slice(1)}
      </span>
    );
  }

  return (
    <span className={`badge badge-type ${className}`}>
      {ISSUE_TYPE_LABELS[value as IssueType]}
    </span>
  );
}
