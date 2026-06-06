"use client";

import React from "react";
import Header from "@/components/Header";
import GradeIndicator from "@/components/ui/GradeIndicator";
import HealthBar from "@/components/ui/HealthBar";
import DebtChart from "@/components/DebtChart";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { CodeReviewResult, GRADE_CONFIG, SEVERITY_CONFIG } from "@/lib/types";
import { getMockReviewResult } from "@/lib/api";

// For the dashboard demo, use mock data from a sample vulnerable code snippet
const SAMPLE_CODE = `def get_user(username):
    query = f"SELECT * FROM users WHERE name = '{username}'"
    result = db.execute(query)
    return result

class UserManager:
    def create_user(self, data): ...
    def send_email(self, user): ...
    def generate_report(self, user): ...
    def backup_database(self): ...`;

export default function DashboardPage() {
  const [data] = React.useState<CodeReviewResult>(() => getMockReviewResult(SAMPLE_CODE));

  const gradeConfig = GRADE_CONFIG[data.overall_grade];

  return (
    <>
      <Header />
      <main className="page-container">
        <div className="page-header">
          <h2 className="page-title">Technical Debt Dashboard</h2>
          <p className="page-subtitle">
            Centralized overview of code health, quality metrics, and remediation estimates
          </p>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-label">Overall Grade</span>
            <span className="kpi-value" style={{ color: gradeConfig.color }}>
              {data.overall_grade}
            </span>
            <span className="kpi-sub">{gradeConfig.label}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Health Score</span>
            <span className="kpi-value">{data.health_score}</span>
            <span className="kpi-sub">out of 100</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Total Issues</span>
            <span className="kpi-value">{data.issues.length}</span>
            <span className="kpi-sub">
              {data.issues.filter((i) => i.severity === "critical").length} critical
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Technical Debt</span>
            <span className="kpi-value" style={{ color: "var(--accent-amber)" }}>
              {data.debt_hours}h
            </span>
            <span className="kpi-sub">estimated remediation</span>
          </div>
        </div>

        {/* Grade + Health Bar */}
        <div style={{ display: "flex", gap: 32, marginBottom: 32, flexWrap: "wrap", alignItems: "center" }}>
          <Card variant="glass" padding="lg">
            <GradeIndicator grade={data.overall_grade} size="md" />
          </Card>
          <div style={{ flex: 1, minWidth: 280 }}>
            <HealthBar score={data.health_score} />
            <div style={{ marginTop: 16 }}>
              <HealthBar score={data.breakdown.security} showLabel={true} />
            </div>
          </div>
        </div>

        {/* Charts */}
        <DebtChart breakdown={data.breakdown} issues={data.issues} />

        {/* Remediation Priority List */}
        <div className="priority-list">
          <h3 className="chart-title" style={{ marginBottom: 4 }}>Remediation Priority</h3>
          <p className="chart-subtitle" style={{ marginBottom: 16 }}>Sorted by severity × estimated effort</p>
          {[...data.issues]
            .sort((a, b) => {
              const severityOrder = { critical: 3, warning: 2, info: 1 };
              return severityOrder[b.severity] - severityOrder[a.severity];
            })
            .map((issue, i) => (
              <div key={i} className="priority-item">
                <span className="priority-rank">{i + 1}</span>
                <div className="priority-info">
                  <p className="priority-title">{issue.title}</p>
                  <p className="priority-meta">
                    Line {issue.line_number} · {issue.issue_type}
                    {issue.owasp_category && ` · ${issue.owasp_category}`}
                  </p>
                </div>
                <Badge type="severity" value={issue.severity} />
                <span className="priority-hours">
                  {issue.severity === "critical" ? "2.5h" : issue.severity === "warning" ? "1.0h" : "0.3h"}
                </span>
              </div>
            ))}
        </div>
      </main>
    </>
  );
}
