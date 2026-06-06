"use client";

import React from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DebtBreakdown, CodeIssue, SEVERITY_CONFIG } from "@/lib/types";

interface DebtChartProps {
  breakdown: DebtBreakdown;
  issues: CodeIssue[];
}

const CATEGORY_LABELS: Record<keyof DebtBreakdown, string> = {
  security: "Security",
  logic: "Logic",
  style: "Code Style",
  performance: "Performance",
  solid: "SOLID",
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip-label">{label}</p>
        <p className="chart-tooltip-value">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function DebtChart({ breakdown, issues }: DebtChartProps) {
  // Radar chart data
  const radarData = (Object.keys(breakdown) as Array<keyof DebtBreakdown>).map((key) => ({
    category: CATEGORY_LABELS[key],
    score: breakdown[key],
    fullMark: 100,
  }));

  // Bar chart data - issues by severity
  const severityData = [
    {
      name: "Critical",
      count: issues.filter((i) => i.severity === "critical").length,
      color: SEVERITY_CONFIG.critical.color,
    },
    {
      name: "Warning",
      count: issues.filter((i) => i.severity === "warning").length,
      color: SEVERITY_CONFIG.warning.color,
    },
    {
      name: "Info",
      count: issues.filter((i) => i.severity === "info").length,
      color: SEVERITY_CONFIG.info.color,
    },
  ];

  return (
    <div className="debt-charts">
      {/* Radar Chart */}
      <div className="chart-card">
        <h3 className="chart-title">Code Quality Breakdown</h3>
        <p className="chart-subtitle">Score by category (0-100)</p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis
                dataKey="category"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: "#6b7280", fontSize: 10 }}
                axisLine={false}
              />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#06b6d4"
                fill="#06b6d4"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="chart-card">
        <h3 className="chart-title">Issues by Severity</h3>
        <p className="chart-subtitle">Distribution of detected issues</p>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={severityData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 11 }}
                axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={60}>
                {severityData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
