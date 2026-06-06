"use client";

import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "glass" | "elevated";
  padding?: "none" | "sm" | "md" | "lg";
}

export default function Card({
  children,
  className = "",
  variant = "default",
  padding = "md",
}: CardProps) {
  return (
    <div className={`card card-${variant} card-p-${padding} ${className}`}>
      {children}
    </div>
  );
}
