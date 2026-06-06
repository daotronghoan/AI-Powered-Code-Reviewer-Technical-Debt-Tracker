"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import CodeInput from "@/components/CodeInput";
import GradeIndicator from "@/components/ui/GradeIndicator";
import HealthBar from "@/components/ui/HealthBar";
import ReviewPanel from "@/components/ReviewPanel";
import DiffViewer from "@/components/DiffViewer";
import Card from "@/components/ui/Card";
import { useReview } from "@/hooks/useReview";

export default function HomePage() {
  const { result, isLoading, error, originalCode, submit, reset } = useReview();

  const handleSubmit = (code: string, language: string) => {
    submit({ code, language });
  };

  const [activeTab, setActiveTab] = React.useState<"issues" | "diff" | "report">("issues");

  return (
    <>
      <Header />
      <main className="page-container">
        {!result && !isLoading && (
          <>
            <div className="home-hero">
              <div className="home-hero-badge">
                <span>⚡</span> AI-Powered Code Analysis
              </div>
              <h2 className="home-title">
                Your Virtual{" "}
                <span className="home-title-accent">Senior Developer</span>
              </h2>
              <p className="home-subtitle">
                Paste your code below for instant AI-powered review. Detects security vulnerabilities,
                logic errors, SOLID violations, and technical debt — with actionable refactoring suggestions.
              </p>
            </div>
            <CodeInput onSubmit={handleSubmit} isLoading={isLoading} />
          </>
        )}

        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner" />
            <p className="loading-text">Analyzing your code...</p>
            <p className="loading-subtext">
              Running security scan, logic analysis, and style checks
            </p>
          </div>
        )}

        {error && (
          <Card variant="glass" padding="lg">
            <p style={{ color: "var(--accent-rose)" }}>⚠️ {error}</p>
          </Card>
        )}

        {result && !isLoading && (
          <>
            {/* Review Summary Header */}
            <div className="review-summary-header">
              <GradeIndicator grade={result.overall_grade} size="lg" />
              <div className="review-summary-metrics">
                <div>
                  <h2 className="review-summary-title">Code Review Complete</h2>
                  <p className="review-summary-text">{result.summary}</p>
                </div>
                <HealthBar score={result.health_score} />
                <div className="review-summary-stats">
                  <div className="summary-stat">
                    <span className="summary-stat-value">{result.issues.length}</span>
                    <span className="summary-stat-label">Issues Found</span>
                  </div>
                  <div className="summary-stat">
                    <span className="summary-stat-value" style={{ color: "var(--accent-amber)" }}>
                      {result.debt_hours}h
                    </span>
                    <span className="summary-stat-label">Est. Debt</span>
                  </div>
                  <div className="summary-stat">
                    <span className="summary-stat-value" style={{ color: "var(--accent-rose)" }}>
                      {result.issues.filter((i) => i.severity === "critical").length}
                    </span>
                    <span className="summary-stat-label">Critical</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="review-tabs">
              {(["issues", "diff", "report"] as const).map((tab) => (
                <button
                  key={tab}
                  className={`review-tab ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "issues" && `Issues (${result.issues.length})`}
                  {tab === "diff" && "Diff View"}
                  {tab === "report" && "Full Report"}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="review-tab-content">
              {activeTab === "issues" && <ReviewPanel issues={result.issues} />}
              {activeTab === "diff" && (
                <DiffViewer originalCode={originalCode} refactoredCode={result.refactored_code} />
              )}
              {activeTab === "report" && (
                <Card variant="glass" padding="lg">
                  <div className="report-content">
                    <h2>📋 Full Review Report</h2>
                    <h3>Summary</h3>
                    <p>{result.summary}</p>
                    <h3>Grade: {result.overall_grade} — Health Score: {result.health_score}/100</h3>
                    <p>Estimated technical debt: <strong>{result.debt_hours} hours</strong></p>
                    <h3>Category Breakdown</h3>
                    <ul>
                      <li><strong>Security:</strong> {result.breakdown.security}/100</li>
                      <li><strong>Logic:</strong> {result.breakdown.logic}/100</li>
                      <li><strong>Code Style:</strong> {result.breakdown.style}/100</li>
                      <li><strong>Performance:</strong> {result.breakdown.performance}/100</li>
                      <li><strong>SOLID Principles:</strong> {result.breakdown.solid}/100</li>
                    </ul>
                    <h3>Issues ({result.issues.length})</h3>
                    {result.issues.map((issue, i) => (
                      <div key={i} style={{ marginBottom: 16 }}>
                        <p><strong>Line {issue.line_number}:</strong> [{issue.severity.toUpperCase()}] {issue.title}</p>
                        <p>{issue.description}</p>
                        {issue.owasp_category && <p><em>OWASP: {issue.owasp_category}</em></p>}
                        {issue.suggested_fix && (
                          <pre><code>{issue.suggested_fix}</code></pre>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* New Review Button */}
            <div style={{ textAlign: "center", padding: "32px 0" }}>
              <button className="btn btn-secondary btn-md" onClick={reset}>
                ← New Review
              </button>
            </div>
          </>
        )}
      </main>
    </>
  );
}
